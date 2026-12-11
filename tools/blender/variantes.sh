#!/usr/bin/env bash
# Génère les variantes de personnages MPFB habillés (une par genre et par style du jeu : casual, chic, sport, street),
# sans cheveux, puis les coiffures à part (V2.1.3 : une par coiffure du jeu, rattachée au squelette par le jeu).
# Usage : bash tools/blender/variantes.sh   (depuis la racine du projet ; Blender 5.3 et MPFB + paquet MakeHuman installés)
set -e
B="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.3/blender.exe}"
gen() { # genre style tenue chaussures sourcils
  "$B" --background --factory-startup -noaudio --python tools/blender/creer_base_mpfb.py -- \
    --genre "$1" --tenue "$3" --chaussures "$4" --cheveux aucun --sourcils "$5" \
    --sortie "public/3d/personnages/adulte_$1_$2.glb" 2>&1 | grep -E "Habillage|Exporté|✘|Traceback|Error" || true
}
gen f casual female_casualsuit01 shoes01 eyebrow004
gen f chic   female_elegantsuit01 shoes05 eyebrow004
gen f sport  female_sportsuit01 shoes03 eyebrow004
gen f street female_casualsuit02 shoes04 eyebrow004
gen h casual male_casualsuit03 shoes02 eyebrow002
gen h chic   male_elegantsuit01 shoes06 eyebrow004
gen h sport  male_casualsuit05 shoes03 eyebrow002
gen h street male_casualsuit01 shoes04 eyebrow006
coif() { # genre
  "$B" --background --factory-startup -noaudio --python tools/blender/creer_base_mpfb.py -- \
    --genre "$1" --coiffures public/3d/personnages/coiffures 2>&1 | grep -E "Coiffures|Exporté|✘|Traceback|Error" || true
}
coif f
coif h
