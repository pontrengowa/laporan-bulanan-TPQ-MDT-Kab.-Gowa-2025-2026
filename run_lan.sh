#!/bin/bash
echo "Menjalankan server Python untuk akses LAN..."
IP=$(hostname -I 2>/dev/null | awk '{print $1}')
if [ -z "$IP" ]; then IP=$(ip -4 addr show 2>/dev/null | awk '/inet /{print $2}' | cut -d/ -f1 | head -n1); fi
echo "IP lokal Anda: $IP"
echo "Buka dari perangkat lain: http://$IP:8000"
python3 -m http.server 8000 --bind 0.0.0.0
