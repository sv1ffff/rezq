#!/usr/bin/env python3
"""Upload a built Pages output directory to Cloudflare Pages (direct upload API).

Used instead of `wrangler pages deploy` when the local npm tree is unavailable.
Reads CF_TOKEN, CF_ACCOUNT and CF_PROJECT from the environment.
"""
import hashlib
import json
import os
import sys
import urllib.error
import urllib.request
import uuid
from pathlib import Path


def main() -> int:
    root = Path(sys.argv[1] if len(sys.argv) > 1 else '.vercel/output/static')
    token = os.environ['CF_TOKEN']
    account = os.environ['CF_ACCOUNT']
    project = os.environ.get('CF_PROJECT', 'rezq')

    manifest = {}
    blobs = {}
    for path in sorted(root.rglob('*')):
        if not path.is_file():
            continue
        rel = '/' + path.relative_to(root).as_posix()
        data = path.read_bytes()
        digest = hashlib.sha256(data).hexdigest()[:32]
        manifest[rel] = digest
        blobs[digest] = data

    print(f'{len(manifest)} files, {sum(len(v) for v in blobs.values())} bytes')

    boundary = '----rezq' + uuid.uuid4().hex
    body = bytearray()

    def field(name: str, value: str) -> None:
        body.extend(f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"\r\n\r\n{value}\r\n'.encode())

    field('manifest', json.dumps(manifest))
    field('branch', 'main')
    field('commit_dirty', 'true')
    field('commit_message', 'deploy from build artifact')

    for digest, data in blobs.items():
        body.extend(
            f'--{boundary}\r\nContent-Disposition: form-data; name="{digest}"; filename="{digest}"\r\n'
            'Content-Type: application/octet-stream\r\n\r\n'.encode()
        )
        body.extend(data)
        body.extend(b'\r\n')

    body.extend(f'--{boundary}--\r\n'.encode())

    url = f'https://api.cloudflare.com/client/v4/accounts/{account}/pages/projects/{project}/deployments'
    request = urllib.request.Request(
        url,
        data=bytes(body),
        method='POST',
        headers={
            'Authorization': f'Bearer {token}',
            'Content-Type': f'multipart/form-data; boundary={boundary}',
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=300) as response:
            payload = json.load(response)
    except urllib.error.HTTPError as error:
        print('HTTP', error.code, error.read().decode()[:2000])
        return 1

    if not payload.get('success'):
        print('failed:', json.dumps(payload.get('errors'))[:2000])
        return 1

    result = payload['result']
    print('deployment:', result.get('id'), result.get('url'), result.get('aliases'))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
