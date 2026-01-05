module.exports = {
    apps: [
        {
            name: 'camera-stream',
            script: 'npm',
            args: 'start',
            cwd: '/var/www/camera',
            env: {
                NODE_ENV: 'production',
                PORT: 3005,
                NEXT_PUBLIC_BASE_URL: 'http://127.0.0.1:3005',
                PYTHON_PATH: '/var/www/camera/.venv/bin/python3'
            },
            instances: 1,
            exec_mode: 'fork',
            autorestart: true,
            watch: false,
            max_memory_restart: '1G'
        }
    ]
};
