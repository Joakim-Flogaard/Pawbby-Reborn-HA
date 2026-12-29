# Pawbby Reborn add-on for Home Assistant

Runs [this fork of Pawbby Reborn](https://github.com/Joakim-Flogaard/Pawbby-Reborn) on Home Assistant OS.

## Install

1. In Home Assistant, open the add-on store, then **⋮ → Repositories**.
2. Add `https://github.com/Joakim-Flogaard/Pawbby-Reborn-HA`.
3. Install **Pawbby Reborn (fork)**. If you used the original add-on, follow the steps below before you start it.
4. Start it and open the web UI on port 3333.

## Move your data from the original add-on

Home Assistant gives every add-on its own storage, so your data has to be copied once.
**Keep the original add-on installed until you have checked the new one.** Uninstalling it can delete its data.

1. Stop the original add-on and turn off **Start on boot**. Both add-ons use port 3333, and stopping it first
   makes sure the backup is complete.
2. Create a backup that includes the original add-on, and download it. If you are asked, download it without encryption.
3. Open the backup (a `.tar` file) with a program such as 7-Zip. Open the archive inside it whose name ends in
   `pawbby_reborn`, then its `data` folder, and extract `pawbby.db`.
4. Copy `pawbby.db` to Home Assistant's `share` folder, for example with the Samba add-on.
5. Start **Pawbby Reborn (fork)**. Its log shows how many users, litter boxes, cats and events were imported.
6. Log in with your existing password and check your cats and history.
7. Delete `pawbby.db` from the `share` folder. It contains the keys of your litter box, and other add-ons can read that folder.

The file is only imported while the new add-on has no users. If you already created an account in it, uninstall the
**new** add-on including its data, install it again and start it with the file in place.

To go back, stop this add-on and start the original one. Anything recorded in the meantime stays in this add-on.

## Update

Updates appear in Home Assistant within about a day of a new Pawbby Reborn release.

## License

[AGPL-3.0](LICENSE)
