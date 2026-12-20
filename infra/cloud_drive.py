"""Shared S3-compatible Cloud Drive helper for Cloudflare R2, Backblaze B2, and AWS S3."""

from __future__ import annotations

import json
import mimetypes
import os
from pathlib import Path
from typing import Any

import boto3
from botocore.config import Config
from botocore.exceptions import ClientError


class CloudDriveConfigError(RuntimeError):
    """Raised when required Cloud Drive environment variables are missing."""


class CloudDriveClient:
    """Thin wrapper around boto3 S3 client for R2, Backblaze B2, and AWS S3."""

    def __init__(
        self,
        bucket: str | None = None,
        endpoint_url: str | None = None,
        access_key_id: str | None = None,
        secret_access_key: str | None = None,
        region_name: str | None = None,
        public_url: str | None = None,
    ) -> None:
        self.bucket = bucket or os.getenv("CLOUD_DRIVE_BUCKET", "")
        self.endpoint_url = (
            endpoint_url
            or os.getenv("CLOUD_DRIVE_ENDPOINT")
            or os.getenv("R2_ENDPOINT_URL")
            or None
        )
        self.access_key_id = access_key_id or os.getenv("CLOUD_DRIVE_ACCESS_KEY_ID", "")
        self.secret_access_key = secret_access_key or os.getenv("CLOUD_DRIVE_SECRET_ACCESS_KEY", "")
        self.region_name = region_name or os.getenv("CLOUD_DRIVE_REGION", "auto")
        self.public_url = (public_url or os.getenv("CLOUD_DRIVE_PUBLIC_URL", "")).rstrip("/")

        if not self.bucket:
            raise CloudDriveConfigError("CLOUD_DRIVE_BUCKET is required.")
        if not self.access_key_id or not self.secret_access_key:
            raise CloudDriveConfigError(
                "CLOUD_DRIVE_ACCESS_KEY_ID and CLOUD_DRIVE_SECRET_ACCESS_KEY are required."
            )

        self._client = boto3.client(
            "s3",
            endpoint_url=self.endpoint_url,
            aws_access_key_id=self.access_key_id,
            aws_secret_access_key=self.secret_access_key,
            region_name=self.region_name,
            config=Config(signature_version="s3v4", retries={"max_attempts": 3, "mode": "standard"}),
        )

    def public_uri_for(self, key: str) -> str:
        """Return public HTTPS URL if configured, otherwise an s3:// URI."""
        clean_key = key.lstrip("/")
        if self.public_url:
            return f"{self.public_url}/{clean_key}"
        return f"s3://{self.bucket}/{clean_key}"

    def upload_file(
        self,
        local_path: str | Path,
        key: str,
        content_type: str | None = None,
    ) -> str:
        """Upload a local file to Cloud Drive and return its public URL or s3:// URI."""
        path = Path(local_path)
        if not path.is_file():
            raise FileNotFoundError(f"Local file not found: {path}")

        guessed_type, _ = mimetypes.guess_type(str(path))
        extra_args: dict[str, str] = {}
        resolved_type = content_type or guessed_type
        if resolved_type:
            extra_args["ContentType"] = resolved_type

        clean_key = key.lstrip("/")
        self._client.upload_file(
            Filename=str(path),
            Bucket=self.bucket,
            Key=clean_key,
            ExtraArgs=extra_args or None,
        )
        return self.public_uri_for(clean_key)

    def download_file(self, key: str, local_path: str | Path) -> Path:
        """Download an object from Cloud Drive to local_path, creating parent dirs."""
        dest = Path(local_path)
        dest.parent.mkdir(parents=True, exist_ok=True)
        clean_key = key.lstrip("/")
        self._client.download_file(Bucket=self.bucket, Key=clean_key, Filename=str(dest))
        return dest

    def presign_url(
        self,
        key: str,
        expires_in: int = 3600,
        method: str = "get_object",
    ) -> str:
        """Generate a presigned URL for reading or writing an object."""
        clean_key = key.lstrip("/")
        return self._client.generate_presigned_url(
            ClientMethod=method,
            Params={"Bucket": self.bucket, "Key": clean_key},
            ExpiresIn=expires_in,
        )

    def list_prefix(self, prefix: str = "", max_keys: int = 1000) -> list[dict[str, Any]]:
        """List objects under a key prefix with pagination."""
        clean_prefix = prefix.lstrip("/")
        results: list[dict[str, Any]] = []
        paginator = self._client.get_paginator("list_objects_v2")
        page_iterator = paginator.paginate(
            Bucket=self.bucket,
            Prefix=clean_prefix,
            PaginationConfig={"MaxItems": max_keys},
        )
        for page in page_iterator:
            for item in page.get("Contents", []):
                results.append(
                    {
                        "key": item["Key"],
                        "size": item["Size"],
                        "last_modified": item["LastModified"].isoformat(),
                        "etag": item.get("ETag", "").strip('"'),
                    }
                )
        return results

    def download_json(self, key: str) -> dict[str, Any]:
        """Fetch and parse a JSON object directly from Cloud Drive."""
        clean_key = key.lstrip("/")
        try:
            response = self._client.get_object(Bucket=self.bucket, Key=clean_key)
        except ClientError as exc:
            raise FileNotFoundError(f"Cloud Drive object not found: {clean_key}") from exc
        body = response["Body"].read().decode("utf-8")
        return json.loads(body)

    def upload_json(self, data: dict[str, Any], key: str) -> str:
        """Serialize a dict as JSON and upload it to Cloud Drive."""
        clean_key = key.lstrip("/")
        payload = json.dumps(data, indent=2).encode("utf-8")
        self._client.put_object(
            Bucket=self.bucket,
            Key=clean_key,
            Body=payload,
            ContentType="application/json",
        )
        return self.public_uri_for(clean_key)


_default_client: CloudDriveClient | None = None


def get_client() -> CloudDriveClient:
    """Return a lazily initialized default CloudDriveClient from environment variables."""
    global _default_client
    if _default_client is None:
        _default_client = CloudDriveClient()
    return _default_client


def upload_file(local_path: str | Path, key: str, content_type: str | None = None) -> str:
    """Upload a local file using the default CloudDriveClient."""
    return get_client().upload_file(local_path, key, content_type=content_type)


def download_file(key: str, local_path: str | Path) -> Path:
    """Download an object using the default CloudDriveClient."""
    return get_client().download_file(key, local_path)


def presign_url(key: str, expires_in: int = 3600, method: str = "get_object") -> str:
    """Create a presigned URL using the default CloudDriveClient."""
    return get_client().presign_url(key, expires_in=expires_in, method=method)


def list_prefix(prefix: str = "", max_keys: int = 1000) -> list[dict[str, Any]]:
    """List objects under a prefix using the default CloudDriveClient."""
    return get_client().list_prefix(prefix, max_keys=max_keys)
