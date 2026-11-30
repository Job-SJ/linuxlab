### Op een server

Een alias als `alias ll='ls -alF'` is een afkorting in je shell. `findmnt` of `mount` toont gekoppelde bestandssystemen. Namen als `/dev/sda` en `/dev/nvme0n1` verwijzen naar verschillende opslaginterfaces. De browsergast gebruikt virtuele apparaten zoals `/dev/wda`.

Op een systemd-systeem start `systemctl start naam` een service nu. `systemctl enable naam` maakt haar onderdeel van een toekomstige opstart. `journalctl -u naam` leest meldingen van die service. Klassieke logs staan vaak onder `/var/log`. De Debian-image van dit lab draait een compacte eigen init en gebruikt deze opdracht als theorie.

### Vraag

Een service draait na `systemctl start`, maar valt na een herstart weg. Welke opdracht ontbreekt waarschijnlijk? Waar zou je foutmeldingen over de service zoeken?
