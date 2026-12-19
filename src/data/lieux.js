// Le lieu de chaque événement : uniquement pour l'image (le décor affiché pendant la scène).
// Ordre : l'identifiant de l'événement, puis sa catégorie. null = le décor du moment.
import { HOUSING } from './housing.js';
import { CAREERS } from './careers.js';

/** Ton intérieur, selon le logement. Sans toit, on reste dehors. */
export function chezToi(s) {
  if (s.age < 18 && s.chezParents !== false) return s.id.milieu === 'riche' ? 'salon_chic' : HOUSING[s.logement]?.scene === 'bidonville' ? 'bidonville' : 'salon';
  if (['rue', 'bidonville'].includes(s.logement) || HOUSING[s.logement]?.scene === 'bidonville') return null;
  return s.logement === 'villa' || s.money > 400000 ? 'salon_chic' : 'salon';
}
const L = {
  toi: 'svc_ami svc_astreinte parents_dispute anniv_cadeau anniv_precaire quitter_parents enfant_ennuis animal enfant_gate soiree_famille petit_frere papa_licencie frere_dette heritage_oncle enf_secret_parent enf_fratrie_alliance ado_parent_alcool jeu_parent_ami cpl_belle_famille cpl_adoption cpl_ex_enfants cpl_recompose kid_premier_mot kid_pere_noel kid_anniversaire kid_question_bebe kid_hamster kid_ami_imaginaire kid_porte kid_mal kid_tatouage kid_coming_out kid_fete_maison kid_racket kid_jeux_video kid_chantage_photo kid_meme_fringue kid_nid_vide kid_boomerang kid_gendre kid_metier_risque kid_reproche kid_entreprise kid_solo kid_silence fam_aidant fam_test_adn fam_maison_enfance fam_gommettes fam_reveillon fam_parents_separation fam_depannage_pc fam_recette fam_alibi fam_addiction fam_valise_grenier fam_prenom_oublie fam_repas_dimanche fam_photo_famille arg_frere_pret sen_garde_petits sen_petit_question sen_petit_ado sen_petit_techno doudou_perdu premiers_pas premier_mot nounou enf_ciseaux enf_gateau enf_piano cambriolage_maison villa_cambriolee degat_des_eaux voisin_bruyant log_punaises log_dpe log_cuisine log_colocation log_premier_chez_soi log_inondation log_chaudiere log_bricolage log_guepes log_tresor log_canicule log_coupure sen_maison_vider ami_heberge ami_secret cpl_charge cpl_compte cpl_message cpl_anniversaire cpl_violence cpl_lettres cpl_vacances_separees cpl_menage_trois cpl_secret_dette sen_couple_maison sen_conjoint_memoire sen_dispute_voeux partenaire_soupcon ultimatum ex_sms arg_cpf arg_abonnements arg_fin_de_mois arg_mot_de_passe arg_achat_impulsif arg_budget_couple_bebe arg_vieux_billets arg_prime_ecolo sen_arnaque_petitfils sen_hiver_froid cpl_arnaque_coeur jeu_frigo_vide cpl_tout_plaquer soc_fete_seul sen_premier_lundi sen_aide_domicile sen_memoires sen_photo_jeune sen_memoire sen_teleconsult rec_lettre_soi rec_lettre_soi_b rec_lettre_soi_c ado_boutons ado_exclusion_groupe cyberharcelement soc_detox buzz met_influence_verite menace_sms berceuse_pays fam_langue rdv_famille sen_veuvage_matin sen_affaires sen_annonces san_menopause san_depression san_arret_tabac san_verre san_dos paris_sportifs crypto jeu_crush_enfance tra_visio tra_teletravail cho_regard manque alcool_derive braquage_j1 braquage_j3 interpellation matignon coup_etat couple_ado ado_babysitting log_voisin_invisible log_colis log_bruit_toi log_vis_a_vis log_ascenseur log_gardien coup_de_main gratitude ani_perroquet sen_jeune_voisin ami_aide trahison_ami pnj_chomage pnj_brouille dette_honneur remords kid_film_enfance sen_pardon sen_dernier_anniv jeu_premier_salaire offre_contrat offre_rivale rec_reponse_haine soc_livre_ecrire met_star_fan met_artiste_page rec_invention_c rec_invention_b soc_collegue_tel voisin_aide placement scandale passe_ressurgit offre_stage',
  chambre: 'kid_nuits kid_lecture_soir enf_monstre bebe_fievre cpl_lits ado_corps crise_quarantaine fugue fugue_action ado_voyage_scolaire cpl_bague',
  parc: 'enf_chef_cabane chien_trouve soc_jury_gateau sen_banc sen_arbre loisir_concours log_potager sen_petanque sen_gym_douce ani_fugue ani_refuge sen_amour_tardif demande_mariage sen_petit_peche san_marathon kid_etoile fam_cousinade log_arbre rec_marcheur club_sport ami_perdu_vue fam_brouille_tondeuse recit_premier_amour log_panneau',
  restaurant: 'rencontre cpl_seul_resto ami_verite ami_argent_resto ami_colere_politique soc_resto_inconnu sen_cafe_habitues ami_pret faux_amis projet_ami ami_a_reussi arg_ami_affaire rdv_ami pnj_pret pnj_retour pnj_jaloux pnj_mentor pnj_reconcil fam_pere_retrouve cpl_distance rupture cpl_divorce_amiable cpl_noces_argent sen_noces_or sen_centenaire ami_groupe_fini tra_pot_depart col_afterwork chasseur_tete voyage_rencontre tentation cavale_reconnu rdv_couple reunion_anciens cpl_appli met_cuisine_rush job_ete rec_reponse_haine_b col_mentor tra_noel_entreprise',
  mairie: 'cpl_temoin cpl_mariage_budget pnj_mariage contrat_mariage soc_vote municipales elections_suivantes naturalisation ceremonie sen_doyen met_elu_permanence arg_taxe_fonciere sen_permis_rendre sen_obseques',
  fete: 'log_fete_voisins sen_bal fete_pays jeu_festival arg_brocante cpl_enterrement_vie sen_benevole',
  boite: 'soiree_ado bagarre_boite soiree_coke ado_premier_concert',
  magasin: 'boulangerie kid_supermarche perdu_supermarche arg_caddie arg_jeu_grattage arg_loterie_bureau met_caisse_auto retrouvailles soc_langue_signes met_secu_enfant met_arnaque_victime cho_benevole rec_apprenti_b caisse_detournee soc_heritage_livre',
  banque: 'conseiller_fiscal faux_conseiller placement_foireux surendettement arg_placement_vert arg_erreur_banque arg_credit_conso arg_faux_rib faux_projet_crypto usurpation log_achat_coeur braquage_j2 krach_boursier recession_eco redressement arg_huissier_erreur arg_trop_percu log_copro sen_viager sen_testament arg_testament_ami fisc jet_prive',
  tribunal: 'proces jure_assises cpl_pension rec_temoin_b rec_temoin_c biz_prudhommes met_avocat_coupable avocat_telephones kid_caution passe_judiciaire fam_tuteur',
  classe: 'dessin_classe harcelement redoublement prof_croit triche_controle secher recit_prof enf_mensonge_vacances enf_nouveau ado_prof_remplacant ado_delegue jeu_imposteur kid_dys kid_harceleur kid_parcoursup kid_arret_etudes met_prof_silence met_prof_parents sen_universite sen_cours_jeunes bac rattrapage brevet orientation apres_bac decrochage ado_prise_parole hommage_prof formation ado_orientation_reve soc_theatre',
  ecole: 'cour_bagarre cantine classe_verte cm2_passage enf_spectacle enf_papa_chomage_cantine kid_bac_fiesta kid_rentree_parent college_rentree joint_college ado_tournage_rumeur kid_creche soc_ovni_retour_ecole rec_capsule rec_capsule_b premiere_clope velo_vole meilleur_ami premier_amour recit_harcelement enf_dent',
  gare: 'arrivee_france nouvelle_ville kid_expat exil_retour jeu_annee_etranger jeu_rater_avion soc_voyage_parent soc_gare_bebe soc_train_lettre retour_france extradition oqtf soc_agression_metro soc_racisme_bus sen_rever_mer mutation',
  hopital: 'svc_blesse accident_route san_urgences tra_accident_collegue kid_chute fam_chute sen_chute_escalier',
  chambre_hopital: 'bebe maladie symptome burnout cpl_fausse_couche cpl_pma jeu_don_gametes ami_malade san_boule san_depistage san_prostate san_don_sang san_greffe_rein san_sourd sen_fin_de_vie sen_petit_naissance rec_don_organe rec_don_organe_b nuit_garde met_garde_dernier met_medecin_desert ordonnances met_soin_manque arg_lunettes arg_dentiste kid_prenom_bebe fam_ehpad sen_residence sen_ami_ehpad fam_confiance blessure grand_mere jeu_service_civique rec_marcheur_b',
  cimetiere: 'enf_mort_papi deuil_petit deuil_parent deuil_conjoint deuil_enfant deuil_fratrie deuil_ami deuil_grandparent deuil fam_inconnue_obseques rec_promesse_b',
  commissariat: 'svc_recrue svc_recrue_erreur svc_retraite svc_nouveau_chef svc_retour svc_depart svc_rival_promu svc_disgrace svc_pause svc_desaccord svc_celebration svc_soutien svc_briefing svc_admin svc_autre_service int_rapport int_proche int_chiffres int_scelles int_remords int_lanceur int_reconnu int_igpn_soupcon int_igpn_decision int_reparer pol_eval pol_specialite pol_recadrage pol_dil_pj pol_dil_financiere pol_dil_mineurs enq_signal enq_analyse enq_piste enq_coord enq_decision enq_fin_resolue enq_fin_libre enq_fin_erreur enq_fin_nullite enq_fin_classee enq_echo_resolue enq_echo_libre enq_echo_erreur enq_echo_nullite police_concours police_affectation police_ecole met_police_annonce police_infiltration rec_temoin arg_permis_points regularisation',
  manif: 'soc_manif kid_manif greve biz_greve tra_syndicat',
  meeting: 'presidentielle',
  bureau_maire: '',
  bureau_president: 'crise_nationale dictature',
  studio: 'label_rap featuring album manager_vole clip feat_caid label_louche soc_choriste met_acteur_role clash interview_media soc_video_virale clip_armes label_saisie',
  stade: 'concert tournee detection_foot detection_basket match_decisif finale_sport paris_truques foot_transfert selection_nationale finale_mondial actu_jo coupe_du_monde met_sport_enfant fin_carriere_sport boxe_gala combat_titre combat_titre_j2',
  palais: 'gala expo paparazzi',
  plage: 'kid_perdu_plage fam_derniere_mer yacht rec_bouteille rec_bouteille_b vacances_enfants',
  cite: 'guetteur proposition_braquage vengeance monter_en_grade reprendre_point sortir_milieu deal_entourage grossiste_propose fournisseur_trahit rivaux guerre_gangs enquete_ofast arrivage mineur_arrete reseau_promo indic_equipe descente_reseau livraison_soir met_crime_mere jeu_retour_quartier controle descente infiltration_j3 petit_vole freestyle betise_jeunesse ami_flic_previent',
  rue: 'int_info int_enveloppe int_chantage pol_plainte pol_dil_proximite enq_terrain enq_echo_classee porte_police scooter telephone_vole_ado portefeuille soc_enfant_seul soc_vol_bicyclette soc_langue_refugie soc_double soc_accident_fuite accident_voiture accident_vehicule panne radar soc_panne_autoroute soc_dispute_parking fam_conduite kid_permis kid_emprunt_voiture soc_covoit met_livreur_pluie rec_musicien rec_musicien_b escroc_offre colis_louche braquage_fuite braquage_propose sortie_prison log_squat expulsion mis_dehors jeu_soiree_sam indic police_intervention police_bavure police_pot_de_vin corruption_flic fresque vitre_cassee enf_chien_mechant arg_don_association fam_perdu_voiture sdf_manche sdf_asso sdf_maraude sdf_musique sdf_ancien_ami casting log_demenagement_amis tra_badge_oublie sen_dessin_tatouage cavale_vie',
  chantier: 'chantier_accident met_chantier_chaleur sdf_boulot',
  bureau: 'cpl_therapie cpl_collegue cho_conseiller cho_entretien_absurde tra_entretien discrimination rec_cv',
};
const PAR_ID = {};
for (const [lieu, ids] of Object.entries(L)) for (const id of ids.split(' ')) PAR_ID[id] ??= lieu;
// Travail et carrière : ton lieu de travail
const PAR_CAT = { Travail: 'travail', 'Carrière': 'travail', Deuil: 'cimetiere', Tribunal: 'tribunal', Logement: 'toi', Banque: 'banque', 'École': 'classe', Amour: 'toi', Famille: 'toi', Business: 'bureau', 'Start-up': 'bureau', Entreprise: 'bureau', Campement: 'bidonville', Casino: 'casino' };

// Ce qu'on met pour l'occasion (dessin seulement) : son mariage, celui des autres, un deuil, le sport, la nuit
const OCCASION_ID = { cpl_mariage_budget: 'mariage', cpl_temoin: 'invite', pnj_mariage: 'invite', gala: 'invite', detection_foot: 'sport', detection_basket: 'sport', san_marathon: 'sport' };
export const occasion = (evId, lieu) => OCCASION_ID[evId] || { cimetiere: 'deuil', chambre: 'nuit' }[lieu] || null;

/** Décor d'un événement, ou null pour garder le décor du moment. */
export function lieuEvenement(s, ev) {
  if (!ev || ev.where === 'prison' || s.voyage) return null;
  if (ev.lieu) return typeof ev.lieu === 'function' ? ev.lieu(s) : ev.lieu === 'toi' ? chezToi(s) : ev.lieu;
  const l = PAR_ID[ev.id] || PAR_CAT[ev.cat] || null;
  if (l === 'travail') return CAREERS[s.carriere?.id]?.scene || null;
  return l === 'toi' ? chezToi(s) : l === 'chambre' ? chezToi(s) && 'chambre' : l;
}
/** Identifiants cités ici mais absents du jeu (contrôle de cohérence). */
export const idsLieux = () => Object.keys(PAR_ID);
