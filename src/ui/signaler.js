// Signalement sans compte : le rapport part dans une table Supabase où le jeu peut seulement écrire
// (lecture, modification et suppression refusées ; 30 envois par minute au plus ; aucune donnée personnelle).
// La clé ci-dessous est la clé « publishable » du projet : elle est faite pour être publique.
const URL_SIG = 'https://hsqlotdbzgopgtnaygni.supabase.co/rest/v1/signalements';
const CLE = 'sb_publishable_PQepCXZfHgS70HykiooqhA_mCiuG283';

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export async function envoyerSignalement({ scene, texte, situation, message, version, appareil }) {
  const r = await fetch(URL_SIG, {
    method: 'POST',
    headers: { apikey: CLE, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    signal: AbortSignal.timeout?.(12000),
    body: JSON.stringify({
      scene: String(scene || 'general').slice(0, 80),
      texte: String(texte || '').slice(0, 1500),
      situation: String(situation || '').slice(0, 2500),
      message: String(message || '').slice(0, 1000),
      version: String(version || '').slice(0, 20),
      appareil: appareil === 'mobile' ? 'mobile' : 'pc',
    }),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
}

// Fenêtre de signalement : la scène citée, une phrase du joueur, Envoyer. GitHub reste proposé en lien discret.
export function signalerHTML({ scene, texte, github }) {
  return `<div class="changelog signal glass" role="dialog" aria-modal="true" aria-labelledby="sig-t">
    <div class="sheet-h"><div><h2 id="sig-t">${scene ? 'Signaler cette scène' : 'Signaler un bug'}</h2><div class="sub">Pas besoin de compte. Les infos de ta partie sont jointes, rien de personnel.</div></div><button class="close" data-sig="fermer" aria-label="Fermer">×</button></div>
    <div class="sheet-b">
      ${texte ? `<blockquote class="sig-scene">${esc(texte.length > 220 ? texte.slice(0, 220) + '…' : texte)}</blockquote>` : ''}
      <label class="sig-l" for="sig-msg">${scene ? 'Qu’est-ce qui ne colle pas ?' : 'Qu’est-ce qui s’est passé ?'} <small>(facultatif)</small></label>
      <textarea id="sig-msg" maxlength="1000" rows="3" placeholder="${scene ? 'Ex. : je suis à la rue et la scène parle de mon appartement' : 'Ex. : le bouton Vieillir ne répond plus après la prison'}"></textarea>
      <p class="sig-err" role="alert" hidden>Envoi impossible (pas de réseau ?). Réessaie, ou passe par GitHub.</p>
      <div class="sig-act"><button class="btn primary" data-sig="envoyer">Envoyer</button><a class="sig-gh" href="${esc(github)}" target="_blank" rel="noopener">ou sur GitHub</a></div>
    </div></div>`;
}
