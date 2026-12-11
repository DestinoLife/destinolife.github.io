#!/usr/bin/env bash
# Génère les variantes de personnages MPFB habillés (une par classe d'âge, genre et coupe de vêtement, V2.1.4 et
# V2.1.6), sans cheveux, puis les coiffures à part (V2.1.3 : une par coiffure du jeu et par classe d'âge, rattachée
# au squelette par le jeu ; un squelette d'enfant n'a pas les mêmes longueurs d'os qu'un squelette d'adulte).
# Usage : bash tools/blender/variantes.sh [--corps | --coiffures]   (depuis la racine du projet ; Blender 5.3, MPFB + paquet MakeHuman)
#   VARIANTES_CLASSES="enfant ado" pour ne refaire que certaines classes d'âge
set -e
B="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.3/blender.exe}"
P=assets/personnages  # sources Blender ; versions optimisées pour le jeu : node tools/optimiser-personnages.mjs → public/3d/personnages
ARG="$1"
CLASSES="${VARIANTES_CLASSES:-adulte ado enfant bebe}"
# Âge du modèle de chaque classe (le jeu ajuste la taille à l'âge réel ; les adultes vieillissent par une clé de forme)
declare -A AGE=([bebe]=1 [enfant]=7 [ado]=14 [adulte]=25)
gen() { # classe genre coupe tenue chaussures sourcils [options]
  [ "$ARG" = "--coiffures" ] && return 0  # coiffures seulement
  local nom="$P/$1_$2_$3.glb"; [ "$1" = bebe ] && nom="$P/bebe_$2.glb"
  "$B" --background --factory-startup -noaudio --python tools/blender/creer_base_mpfb.py -- \
    --genre "$2" --age "${AGE[$1]}" --tenue "$4" --chaussures "$5" --cheveux aucun --sourcils "$6" "${@:7}" \
    --sortie "$nom" 2>&1 | grep -E "Tenue en|Vieillesse :|Exporté|✘|Traceback|Error" || true
}
a_faire() { [[ " $CLASSES " == *" $1 "* ]]; }
# Une coupe par silhouette de vêtement (catalogue.js, coupe3d) ; le jeu teinte haut, bas, chemise, cravate
# et chaussures selon la tenue (OUTFITS). Les vêtements d'homme s'ajustent aussi au corps féminin (MPFB).
if a_faire adulte; then
  gen adulte f tshirt    female_casualsuit01  shoes04 eyebrow004
  gen adulte f short     female_casualsuit01  shoes01 eyebrow004 --bermuda
  gen adulte f manches   male_casualsuit02    shoes01 eyebrow004
  gen adulte f chemise   male_casualsuit01    shoes06 eyebrow004
  gen adulte f veste     male_casualsuit05    shoes02 eyebrow004
  gen adulte f costume   female_elegantsuit01 shoes05 eyebrow004
  gen adulte f salopette male_worksuit01      shoes02 eyebrow004
  gen adulte h tshirt    male_casualsuit04    shoes04 eyebrow002
  gen adulte h short     male_casualsuit04    shoes04 eyebrow002 --bermuda
  gen adulte h manches   male_casualsuit02    shoes04 eyebrow002
  gen adulte h chemise   male_casualsuit01    shoes06 eyebrow002
  gen adulte h veste     male_casualsuit05    shoes02 eyebrow002
  gen adulte h costume   male_elegantsuit01   shoes06 eyebrow002
  gen adulte h salopette male_worksuit01      shoes02 eyebrow002
fi
# Enfants et ados : trois coupes (les autres tenues prennent la plus proche, catalogue.js)
for c in ado enfant; do
  if a_faire $c; then
    gen $c f tshirt  female_casualsuit01 shoes04 eyebrow004
    gen $c f short   female_casualsuit01 shoes01 eyebrow004 --bermuda
    gen $c f manches male_casualsuit02   shoes01 eyebrow004
    gen $c h tshirt  male_casualsuit04   shoes04 eyebrow002
    gen $c h short   male_casualsuit04   shoes04 eyebrow002 --bermuda
    gen $c h manches male_casualsuit02   shoes04 eyebrow002
  fi
done
# Bébés : tee-shirt et short, pieds nus
if a_faire bebe; then
  gen bebe f - male_casualsuit04 aucun eyebrow004 --bermuda
  gen bebe h - male_casualsuit04 aucun eyebrow002 --bermuda
fi
coif() { # classe genre [options]
  local pre="$1_"; [ "$1" = adulte ] && pre=""
  "$B" --background --factory-startup -noaudio --python tools/blender/creer_base_mpfb.py -- \
    --genre "$2" --age "${AGE[$1]}" --prefixe "$pre" --coiffures $P/coiffures "${@:3}" 2>&1 | grep -E "Coiffures|Exporté|✘|Traceback|Error" || true
}
[ "$1" = "--corps" ] && { node tools/optimiser-personnages.mjs | tail -1; exit 0; }  # corps seulement
for c in adulte ado enfant; do a_faire $c && { coif $c f; coif $c h; }; done
if a_faire bebe; then coif bebe f --garder rase; coif bebe h --garder rase; fi
# Versions du jeu (V2.1.7) : atlas, couches teintées par le shader, meshopt → public/3d/personnages
node tools/optimiser-personnages.mjs | tail -1
exit 0
