# Dristi deploy

Push to the `dristi` branch of the GitHub repo. Within a minute the VM
(103.69.149.64) fetches it, rebuilds the images, swaps the containers and
health-checks them; a failed build or health check rolls back to the previous
commit and images. One commit that failed is not retried; push a fix.

- Log: `/var/log/dristi-deploy.log` on the VM; status: `systemctl list-timers dristi-deploy.timer`.
- Deployed commit: `/var/lib/dristi/deployed-sha`.
- Pause deploys: `sudo systemctl stop dristi-deploy.timer`; resume with `start`.
- Host-only files stay on the VM, untracked: `.env`, `docker-compose.override.yml`, `nginx/`, `certbot/`.

Files here are copies of what is installed on the VM: `dristi-deploy` ->
`/usr/local/sbin/`, the units -> `/etc/systemd/system/`, `deploy.env.example`
-> `/etc/dristi/deploy.env`. Changing them here does not change the VM.
