#!/usr/bin/env bash
# Génère les variantes de personnages MPFB habillés (une par genre et par style du jeu : casual, chic, sport, street).
# Usage : bash tools/blender/variantes.sh   (depuis la racine du projet ; Blender 5.3 et MPFB + paquet MakeHuman installés)
set -e
B="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.3/blender.exe}"
gen() { # genre style tenue chaussures cheveux sourcils
  "$B" --background --factory-startup -noaudio --python tools/blender/creer_base_mpfb.py -- \
    --genre "$1" --tenue "$3" --chaussures "$4" --cheveux "$5" --sourcils "$6" \
    --sortie "public/3d/personnages/adulte_$1_$2.glb" 2>&1 | grep -E "Habillage|Exporté|✘|Traceback|Error" || true
}
gen f casual female_casualsuit01 shoes01 ponytail01 eyebrow004
gen f chic   female_elegantsuit01 shoes05 long01 eyebrow004
gen f sport  female_sportsuit01 shoes03 bob01 eyebrow004
gen f street female_casualsuit02 shoes04 braid01 eyebrow004
gen h casual male_casualsuit03 shoes02 short02 eyebrow002
gen h chic   male_elegantsuit01 shoes06 short04 eyebrow004
gen h sport  male_casualsuit05 shoes03 short01 eyebrow002
gen h street male_casualsuit01 shoes04 afro01 eyebrow006
