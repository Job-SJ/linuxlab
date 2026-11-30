`apt update` ververst de pakketindex. `apt install apache2` installeert het pakket met zijn afhankelijkheden op een systeem dat het archief kan bereiken. `dpkg -l apache2` en `dpkg -L apache2` laten je het installatieresultaat inspecteren. Deze browseromgeving gebruikt standaard geen externe gastverbinding.

Op een standaard Debian-installatie bevatten bestanden in `/etc/apache2/sites-available/` virtual hosts. Een regel als `DocumentRoot /var/www/html` bepaalt de map waar Apache statische bestanden voor die host zoekt. Een wijziging hoort op een reguliere installatie eerst door `apache2ctl configtest` te gaan voordat je de service herlaadt.

Een beheerder wil statische bestanden uit `/srv/lesmateriaal` aanbieden. Welke instelling wijst de virtuele host naar die map?
