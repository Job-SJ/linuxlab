Bash kan een commando op de achtergrond starten. `$!` bevat direct daarna het proces-ID. `wait` wacht op een kindproces en geeft de exitstatus terug.

### Opdracht

1. Start `sleep 300` op de achtergrond en schrijf het proces-ID naar `proces.pid`.
2. Stuur dat proces `SIGTERM`.
3. Gebruik `wait` voor dat proces en schrijf de exitstatus naar `status.txt`.

Voer de stappen in dezelfde interactieve shell uit.
