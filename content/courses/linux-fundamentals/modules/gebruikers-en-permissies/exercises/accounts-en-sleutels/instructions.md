`id` toont de user-ID en groepen. Een beheerder kan met `useradd` en `groupadd` accounts en groepen aanmaken. Met `usermod -g` stel je de primaire groep in. Met `usermod -aG` voeg je een aanvullende groep toe. Zonder `-a` kan `-G` bestaande aanvullende groepen vervangen. Met `chown` wijzig je het eigenaarschap van bestanden. Met `sudo -l` bekijk je welke opdrachten een account als een andere gebruiker mag uitvoeren.

`ssh-keygen` maakt een privésleutel en publieke sleutel. Op een externe machine kan de publieke sleutel in `~/.ssh/authorized_keys` komen. Stel strikte toegangsrechten in, typisch 700 voor `~/.ssh` en 600 voor `authorized_keys`. Dit lab vereist geen SSH-server of netwerk.

### Vraag

Een collega vraagt je welke helft van een SSH-sleutelpaar in `authorized_keys` thuishoort. Welke deel je, waar bewaar je de andere en waarom?
