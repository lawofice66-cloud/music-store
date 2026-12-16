#!/usr/bin/env python3
import os
import sys
import json
import re
import zipfile
import subprocess
import shutil

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DIST_DIR = os.path.join(ROOT_DIR, 'dist')
PUBLIC_DIR = os.path.join(ROOT_DIR, 'public')
PUBLIC_COVERS_DIR = os.path.join(PUBLIC_DIR, 'covers')
UPLOADS_DIR = os.path.join(ROOT_DIR, 'uploads')
FUNCTIONS_DIR = os.path.join(ROOT_DIR, 'functions')
DB_JSON_PATH = os.path.join(ROOT_DIR, 'data', 'db.json')
WORKER_PATH = os.path.join(ROOT_DIR, 'worker.ts')

def sync_uploads_and_db_to_static():
    if os.path.exists(DB_JSON_PATH) and os.path.exists(WORKER_PATH):
        print("Syncing data/db.json tracks (additions, edits, deletions) into worker.ts CATALOG_TRACKS...")
        try:
            with open(DB_JSON_PATH, 'r', encoding='utf-8') as f:
                db_data = json.load(f)
                db_tracks = db_data.get('tracks', [])
                deleted_ids = set(db_data.get('deletedTrackIds', []) or [])
            if db_tracks:
                db_by_id = {t.get('id'): t for t in db_tracks if t.get('id') and t.get('id') not in deleted_ids}
                with open(WORKER_PATH, 'r', encoding='utf-8') as f:
                    worker_content = f.read()
                mw = re.search(r'(const CATALOG_TRACKS:\s*any\[\]\s*=\s*)(\[.*?\]);', worker_content)
                if mw:
                    w_arr = json.loads(mw.group(2))
                    existing_w_by_id = {wt.get('id'): wt for wt in w_arr if wt.get('id')}
                    synced_arr = []
                    for src_t in db_tracks:
                        tid = src_t.get('id')
                        if not tid or tid in deleted_ids:
                            continue
                        wt = dict(existing_w_by_id.get(tid, {}))
                        wt.update(src_t)
                        # Keep worker.ts lightweight (<150 KB) for GitHub sync & Cloudflare Workers:
                        # keep R2/HTTP cover URLs, omit giant inline base64 data URLs (already in frontend bundle)
                        raw_cov = str(src_t.get('coverImage') or wt.get('coverImage') or '')
                        if raw_cov.startswith('data:'):
                            wt['coverImage'] = ''
                        wt.pop('cover', None)
                        if 'artist' not in wt:
                            wt['artist'] = 'FALLEN 75 FRANCE'
                        if 'views' not in wt:
                            wt['views'] = src_t.get('plays', 750)
                        synced_arr.append(wt)
                    new_worker = (
                        worker_content[:mw.start(2)]
                        + json.dumps(synced_arr, ensure_ascii=False, separators=(',', ':'))
                        + worker_content[mw.end(2):]
                    )
                    with open(WORKER_PATH, 'w', encoding='utf-8') as f:
                        f.write(new_worker)
        except Exception as e:
            print(f"Warning syncing worker.ts: {e}")

def run_build():
    sync_uploads_and_db_to_static()

    print("Generating schema.sql with all tracks...")
    ret_schema = subprocess.run(["python3", "scripts/generate_schema_sql.py"], cwd=ROOT_DIR)
    if ret_schema.returncode != 0:
        print("Schema generation failed!")

    print("Executing npm run build...")
    ret = subprocess.run(["npm", "run", "build"], cwd=ROOT_DIR)
    if ret.returncode != 0:
        print("Build failed!")
        sys.exit(1)
    print("Build succeeded.")

def create_cloudflare_fullstack_zip():
    print("Packaging Compact Cloudflare Full-Stack Package (<35 files for GitHub & Cloudflare)...")
    zip_path = os.path.join(PUBLIC_DIR, 'fallen75france-cloudflare-pages.zip')
    
    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
        # 1. Add dist/ files (Frontend static assets with embedded covers)
        for root, dirs, files in os.walk(DIST_DIR):
            dirs[:] = [d for d in dirs if d not in {'covers', 'aistudio'}]
            for file in files:
                if file.endswith('.zip') or file.endswith('.cjs') or file.endswith('.cjs.map'):
                    continue
                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, DIST_DIR)
                zipf.write(full_path, arcname=rel_path)

        # 2. Add functions/ directory (Cloudflare Pages Functions with D1/R2)
        if os.path.exists(FUNCTIONS_DIR):
            for root, dirs, files in os.walk(FUNCTIONS_DIR):
                for file in files:
                    full_path = os.path.join(root, file)
                    rel_path = os.path.relpath(full_path, ROOT_DIR)
                    zipf.write(full_path, arcname=rel_path)

        # 3. Add configuration and schema files
        important_files = ['wrangler.toml', 'schema.sql', 'worker.ts', 'DEPLOY_CLOUDFLARE.md']
        for fname in important_files:
            fpath = os.path.join(ROOT_DIR, fname)
            if os.path.exists(fpath):
                zipf.write(fpath, arcname=fname)
    
    full_deploy_zip = os.path.join(PUBLIC_DIR, 'fallen75-cloudflare-full-deploy.zip')
    shutil.copyfile(zip_path, full_deploy_zip)

    if os.path.exists(DIST_DIR):
        shutil.copyfile(zip_path, os.path.join(DIST_DIR, 'fallen75france-cloudflare-pages.zip'))
        shutil.copyfile(zip_path, os.path.join(DIST_DIR, 'fallen75-cloudflare-full-deploy.zip'))
            
    print(f"Cloudflare Full-Stack ZIP created at: {zip_path} & {full_deploy_zip} ({os.path.getsize(zip_path)} bytes)")

def create_source_code_zip():
    print("Packaging Compact Source Code ZIP (<70 files for 1-click GitHub drag & drop)...")
    zip_path = os.path.join(PUBLIC_DIR, 'fallen75france-full-source.zip')
    
    exclude_dirs = {'node_modules', '.git', 'dist', '.next', '.cache', '.aistudio', 'uploads', 'covers', 'aistudio', 'scripts'}
    exclude_extensions = {'.zip', '.log', '.lock'}
    exclude_files = {'admin.html', 'storefront.html', 'fallback_140_tracks.json', 'fallback_140_tracks_seeded.json'}
    
    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(ROOT_DIR):
            dirs[:] = [d for d in dirs if d not in exclude_dirs]
            for file in files:
                if file in exclude_files:
                    continue
                ext = os.path.splitext(file)[1]
                if ext in exclude_extensions:
                    continue
                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, ROOT_DIR)
                if rel_path.startswith('public/fallen75france'):
                    continue
                zipf.write(full_path, arcname=rel_path)

    dist_copy = os.path.join(DIST_DIR, 'fallen75france-full-source.zip')
    if os.path.exists(DIST_DIR):
        with open(zip_path, 'rb') as f_in, open(dist_copy, 'wb') as f_out:
            f_out.write(f_in.read())

    print(f"Source code ZIP created at: {zip_path} ({os.path.getsize(zip_path)} bytes)")

if __name__ == '__main__':
    if '--quick-zip-only' in sys.argv:
        sync_uploads_and_db_to_static()
        subprocess.run(["python3", "scripts/generate_schema_sql.py"], cwd=ROOT_DIR)
        create_cloudflare_fullstack_zip()
        create_source_code_zip()
    else:
        run_build()
        create_cloudflare_fullstack_zip()
        create_source_code_zip()
    print("All ZIP packages ready for Cloudflare deployment!")
