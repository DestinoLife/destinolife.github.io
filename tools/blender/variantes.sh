#!/usr/bin/env bash
# Génère les variantes de personnages MPFB habillés (une par genre et par coupe de vêtement, V2.1.4),
# sans cheveux, puis les coiffures à part (V2.1.3 : une par coiffure du jeu, rattachée au squelette par le jeu).
# Usage : bash tools/blender/variantes.sh   (depuis la racine du projet ; Blender 5.3 et MPFB + paquet MakeHuman installés)
set -e
B="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.3/blender.exe}"
gen() { # genre coupe tenue chaussures sourcils [options]
  "$B" --background --factory-startup -noaudio --python tools/blender/creer_base_mpfb.py -- \
    --genre "$1" --tenue "$3" --chaussures "$4" --cheveux aucun --sourcils "$5" "${@:6}" \
    --sortie "public/3d/personnages/adulte_$1_$2.glb" 2>&1 | grep -E "Tenue en|Exporté|✘|Traceback|Error" || true
}
# Une coupe par silhouette de vêtement (catalogue.js, coupe3d) ; le jeu teinte haut, bas, chemise, cravate
# et chaussures selon la tenue (OUTFITS). Les vêtements d'homme s'ajustent aussi au corps féminin (MPFB).
gen f tshirt    female_casualsuit01  shoes01 eyebrow004
gen f short     female_casualsuit01  shoes01 eyebrow004 --bermuda
gen f manches   male_casualsuit02    shoes01 eyebrow004
gen f chemise   male_casualsuit01    shoes06 eyebrow004
gen f veste     male_casualsuit05    shoes02 eyebrow004
gen f costume   female_elegantsuit01 shoes05 eyebrow004
gen f salopette male_worksuit01      shoes02 eyebrow004
gen h tshirt    male_casualsuit04    shoes04 eyebrow002
gen h short     male_casualsuit04    shoes04 eyebrow002 --bermuda
gen h manches   male_casualsuit02    shoes04 eyebrow002
gen h chemise   male_casualsuit01    shoes06 eyebrow002
gen h veste     male_casualsuit05    shoes02 eyebrow002
gen h costume   male_elegantsuit01   shoes06 eyebrow002
gen h salopette male_worksuit01      shoes02 eyebrow002
coif() { # genre
  "$B" --background --factory-startup -noaudio --python tools/blender/creer_base_mpfb.py -- \
    --genre "$1" --coiffures public/3d/personnages/coiffures 2>&1 | grep -E "Coiffures|Exporté|✘|Traceback|Error" || true
}
[ "$1" = "--corps" ] && exit 0  # corps seulement
coif f
coif h
