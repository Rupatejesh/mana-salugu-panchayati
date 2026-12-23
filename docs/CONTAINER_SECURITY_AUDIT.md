# Container & Supply-Chain Security Audit — SALUGU 360° (Phase 19)

| Control                                 | Implementation                                                                                                                              |      Status      |
| :-------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------ | :--------------: |
| Build Context Isolation                 | `server/.dockerignore` & `client/.dockerignore` exclude `.env*`, `node_modules`, `.git`, `tests`, `e2e`, `test-results`, `*.md`             |   ✅ Verified    |
| Non-Root Backend                        | `USER node` in `server/Dockerfile`                                                                                                          |  ✅ Configured   |
| Zero Secrets in Image Layers            | `env_file: ./server/.env` at runtime only; frontend receives only public `VITE_API_BASE_URL=/api/v1`                                        |  ✅ Configured   |
| Privilege Restrictions                  | `security_opt: no-new-privileges:true`, zero `--privileged`, zero Docker socket mount                                                       |  ✅ Configured   |
| Nginx Token Suppression                 | `server_tokens off;`, `nosniff`, `SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, `X-Robots-Tag: noindex, nofollow` on private routes |  ✅ Configured   |
| Dependency Vulnerabilities              | `npm audit --omit=dev` → **`0` vulnerabilities** (`server` & `client`)                                                                      |   ✅ Verified    |
| Live Container Image Build & Trivy Scan | **Pending Docker Desktop daemon startup** (`dockerDesktopLinuxEngine` offline during audit)                                                 | ⏸ Honest Pending |
