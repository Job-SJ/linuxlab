### Shell en opstartbestanden

`printf '%s\n' "$0"` helpt je de huidige shell herkennen. `$SHELL` geeft de ingestelde shell van je account. Bash leest in een interactieve niet-login-shell typisch `~/.bashrc`. Login-shells lezen onder andere `/etc/profile` en een persoonlijk profielbestand.

### Paden en hulp

`PATH` is een lijst mappen gescheiden door dubbele punten. `command -v grep` vertelt hoe de shell `grep` vindt. `type -a` toont meerdere kandidaten. Met `man 1 grep` open je een handleiding op systemen die man-pages installeren. Op deze compacte image kan `grep --help` een praktisch alternatief zijn.

### Bestandssysteem

`/etc` bevat systeemconfiguratie, `/home` bevat gebruikersmappen, `/var` bevat veranderlijke data en `/proc` toont informatie uit de kernel. Gebruik `rmdir` voor een lege map en `rm` voor een bestand.
