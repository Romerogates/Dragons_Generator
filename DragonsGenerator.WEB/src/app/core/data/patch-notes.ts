/**
 * Journal des versions. La plus récente en premier.
 * `version` = `1.{nombre de commits}` affiché dans le pied de page.
 * `player` : langage joueur, aucun terme technique. `tech` : détail pour le support.
 */
export interface PatchNote {
  version: string;
  date: string;
  title: string;
  player: string[];
  tech: string[];
}

export const PATCH_NOTES: readonly PatchNote[] = [
  {
    version: '1.512',
    date: '2026-12-31',
    title: 'Fiche PDF : Âme et grimoire ensorceleur',
    player: [
      'Sur la fiche PDF, l’idéal, les traits, les obligations et les failles tiennent dans la colonne Âme.',
      'La lignée de l’ensorceleur s’écrit sur la ligne Atavisme du grimoire.',
      'Les Folies s’écrivent dans leur cadre ; les cercles de Corruption se remplissent selon chaque palier.',
      'À la création, l’idéal, les traits, les liens et les failles sont limités pour tenir sur la fiche.',
    ],
    tech: [
      '`drawPage3` : `textWrappedFit` colonne Âme (53 mm, 4 lignes) ; Folies en x=402 ; cercles Corruption 4×5.',
      '`GRIMOIRE_PANEL_SORCERER.line1Y` 229 (règle Atavisme).',
      '`PERSONALITY_FIELD_MAX` 220 sur identité, historique custom, `applyIdentityInCreation` et build perso.',
    ],
  },
  {
    version: '1.511',
    date: '2026-12-31',
    title: 'Table plus claire, PDF soirée MJ',
    player: [
      'Pendant une session, « Ma fiche » ouvre tout de suite les PV, les sorts et les attaques.',
      'Sur le calendrier et l’accueil de campagne, on voit d’un coup d’œil qui vient, qui hésite et qui ne vient pas.',
      'Sur téléphone, le Codex se cherche plus facilement et les fiches ont des boutons plus grands.',
      'Le PDF soirée du MJ reprend l’initiative, les cartes, les notes et l’XP des joueurs.',
    ],
    tech: [
      'Handoff `preferCompact` + fiche table sans attendre le PDF ; `character-play-view` barre PV/CA/Init.',
      'RSVP groupé `groupScheduleRsvps` + `app-rsvp-presence-board` (calendrier + overview).',
      'Codex hub recherche sticky ; `codex-detail-shell` titre + Suivant collé en bas sur mobile.',
      '`species-by-id` : Suivant recharge la fiche (paramMap) et affiche le nom de l’espèce suivante.',
      '`buildEveningMjSheet` + 5e arg `renderEveningPdf` ; export soirée et pack unifié.',
    ],
  },
  {
    version: '1.510',
    date: '2026-12-10',
    title: 'Fiche : aperçu PDF mieux cadré à l’écran',
    player: [
      'Sur la fiche héros, l’aperçu PDF laisse assez de place pour les flèches de page sans les couper.',
    ],
    tech: [
      '`character-sheet` : padding/header resserrés ; `--pdf-fit-height: 100dvh - sticky - 8.25rem`.',
      '`pdf-page-preview` bare : gap 0.4rem ; défaut `--pdf-fit-height` −8rem (place flèches).',
    ],
  },
  {
    version: '1.509',
    date: '2026-12-10',
    title: 'Fiche PDF : pastilles d’utilisations mieux calées',
    player: [
      'Sur la fiche PDF, les pastilles à cocher (repos court / long) sont un peu plus hautes et mieux espacées.',
    ],
    tech: [
      'PDF page 2 : `featureUseCircleSpacingPx` 11→14, `featureUseCircleYOffsetPx` 2→5 (PAGE2).',
    ],
  },
  {
    version: '1.508',
    date: '2026-12-10',
    title: 'Deploy : plus de renew HTTPS sur chaque push',
    player: [],
    tech: [
      '`deploy.yml` : retire `renew-letsencrypt.sh` du SSH (évite site down + hang certbot) ; renew = cron lundi 04:00.',
      '`renew-letsencrypt.sh` : `timeout 180s` autour de `certbot renew --standalone`.',
      '`e2e-run` : `docker/login-action@v3` → `@v4` (warning Node 20 deprecated).',
    ],
  },
  {
    version: '1.507',
    date: '2026-12-10',
    title: 'Fiche PDF : astuces mieux placées page 2',
    player: [
      'Sur la fiche PDF (page Aptitudes), « Astuces connues » n’est plus coincé sur le titre Regain en repos court.',
      'Les points d’astuce ne sont plus répétés quand la Besace affiche déjà ses pastilles.',
    ],
    tech: [
      'PDF page 2 : `drawPage2ClassResources` sous Usage illimité (ou col. 2 repos court) ; masque `points_astuce` si Besace avec uses ; `classResourcesFontSize` 9.',
    ],
  },
  {
    version: '1.506',
    date: '2026-11-29',
    title: 'CI : nightly plus résistant au rate-limit Docker',
    player: [],
    tech: [
      '`e2e-run` prefetch `node:24-alpine` : login Docker Hub (secrets), miroirs docker.io → mirror.gcr.io → public.ecr.aws, cache Actions `/tmp/dg-docker-cache`, retries avec jitter.',
      '`e2e-nightly.yml` + `deploy.yml` e2e : passent `DOCKERHUB_USERNAME` / `DOCKERHUB_TOKEN`.',
    ],
  },
  {
    version: '1.505',
    date: '2026-11-22',
    title: 'Barre téléphone : Accueil à gauche',
    player: [
      'Sur téléphone, la barre du bas commence par Accueil, puis Table, Héros, Codex, Guide et Plus.',
    ],
    tech: [
      'mobile-bottom-nav : grid-cols-6 + lien Accueil `/` (bottom-nav-home, fluent-emoji:house) ; isNavPathActive Accueil en match exact.',
    ],
  },
  {
    version: '1.504',
    date: '2026-11-22',
    title: 'Liens cassés réparés (Messages, guide, Codex)',
    player: [
      'Sans conversation, le bouton « Ouvrir Amis » dans Messages mène bien à la page Amis.',
      'Dans Messages, « Forger un héros » ouvre bien la création de personnage.',
      'Dans le guide, les liens vers les réglages de notifications arrivent sur le bon onglet.',
      'Le retour du livre bestiaire de campagne ramène à l’onglet Préparation.',
      'Dans le résumé des équipements du Codex, chaque ligne ouvre la bonne fiche.',
    ],
    tech: [
      '`friend-chat-dock` : empty → `dismissForNavigation()` ; forge → `/create` (plus `/character-creation`).',
      '`equipments-summary` : `/equipments/:id` (plus `/data/equipments`).',
      '`guide-topic` + `book-reader-shell` + `codex-detail-shell` : `parseNotificationActionPath` pour les `routerLink` avec `?query`.',
      '`admin` patch-notes : `routerLink` à la place de `href` full reload.',
    ],
  },
  {
    version: '1.503',
    date: '2026-11-22',
    title: 'Messages : une seule croix sur téléphone',
    player: [
      'Sur téléphone, le panneau Messages n’a plus qu’une croix pour fermer (plus celle en double à gauche).',
    ],
    tech: [
      '`friend-chat-dock` liste : suppression du bouton Fermer `lg:hidden` à gauche ; une seule croix à droite, titre aligné à gauche.',
    ],
  },
  {
    version: '1.502',
    date: '2026-11-21',
    title: 'Campagne : soirée plus claire, prépa en dossier, table allégée',
    player: [
      'Sur la page de garde, un seul gros bouton pour la prochaine étape (entrer en session, ouvrir la table, ou voir les soirées).',
      'Les joueurs ont un onglet Soirées en lecture pour voir les dates planifiées et rejoindre quand la table est ouverte.',
      'Dans Préparation, un tableau récap montre ce qui est prêt pour la soirée (scénario, créatures, donjons…).',
      'À la table plein écran, Zen, Secrets et Terminer sont regroupés avec les onglets de session ; sans carte, un message clair indique que la carte arrive.',
      'Sur téléphone, Archiver / Quitter / Fermer sont dans un menu Plus pour dégager l’en-tête.',
    ],
    tech: [
      '`hub-next-action` : `isTableDm`, CTA `enter_session` / `calendar` / `sessions` ; plus de CTA sessions mort pour joueur avant réouverture de l’onglet.',
      'Overview : CTA unique ; checklist 1ʳᵉ session masquée si live/planned ; next-action bandeau hors overview.',
      'Prépa : dossier tuiles `prep-dossier` + empty pré-tirés joueur ; sessions visibles joueur (`visibleCampaignHubTabs` + clamp).',
      '`/play` : outils dans sticky tabs ; dock Live sans « Panneau table » ; `play-empty-hint` carte joueur.',
      'Persist hub table/prep/content/roster/members/pdf : gardes `campaignIsTableDm` (co-MJ) au lieu de `isOwner` seul.',
    ],
  },
  {
    version: '1.501',
    date: '2026-11-21',
    title: 'XP fiable et table retrouvée après rechargement',
    player: [
      'Distribuer l’XP d’une rencontre n’échoue plus quand la table vient d’être modifiée au même moment : les joueurs reçoivent bien leur XP.',
      'Après avoir rechargé une page du Codex pendant une session, le bouton de la table et « Ajouter à la table » restent disponibles.',
    ],
    tech: [
      '`POST /me/campaigns/{id}/award-xp` : retry sur `DbUpdateConcurrencyException` (token `Campaign.UpdatedAt`), comme les autres endpoints live — évitait des 500 en course avec le PUT d’import party.',
      '`campaign-session-dock` : réhydrate la campagne depuis `persistedCampaignId` (GET) quand le dock n’a pas de `liveCampaign` (reload hors hub).',
      'E2E nightly : helper `enterPlayCombat`, attente de la réponse `award-xp` 200, helpers Forge par `dispatchEvent` (compétences, langues, magie) ; hooks `data-testid="language-pick"` et `data-selected` sur les cartes de sorts. Confirmer les sorts passe directement à Identité.',
    ],
  },
  {
    version: '1.500',
    date: '2026-11-21',
    title: 'Téléphone : boutons Session et Messages séparés',
    player: [
      'Sur téléphone, le bouton vert de la session en cours est maintenant bien au-dessus du bouton Messages, au lieu de le chevaucher.',
    ],
    tech: [
      '`campaign-session-dock` : FAB `max-lg:mb-[calc(2.75rem+safe-area)]` pour s’empiler au-dessus du FAB `friend-chat-dock` (mobile uniquement).',
    ],
  },
  {
    version: '1.499',
    date: '2026-11-21',
    title: 'Prépa : plus de petit saut entre les sous-onglets',
    player: [
      'Dans Prépa, passer de Scénario à Créatures, Donjons ou Pré-tirés ne fait plus remonter la page.',
    ],
    tech: [
      '`revealHubContent()` vise `[data-prep-subnav]` sur l’onglet Prépa (au lieu du haut de `app-campaign-detail-tabs`, qui inclut le guide MJ).',
      '`campaign-detail-prep` : `min-h-[100dvh]` pour éviter le clamp du scroll quand un sous-onglet est court (ex. Créatures vide).',
    ],
  },
  {
    version: '1.498',
    date: '2026-11-21',
    title: 'Campagne : les onglets ne remontent plus la page',
    player: [
      'Dans une campagne, changer d’onglet (Scénario, Créatures, Donjons…) ne vous renvoie plus tout en haut : vous restez où vous étiez.',
      'Si vous cliquez depuis le bas de la page, la nouvelle section se replace juste sous les onglets pour voir tout de suite ce qui a changé.',
    ],
    tech: [
      '`KeepScrollViewportScroller` (core/routing) remplace `ViewportScroller` : ignore le scroll-top du routeur si `extras.state.keepScroll` (`KEEP_SCROLL_STATE`). Utilisé par `CampaignHubNavService.syncTabQueryParams` et `CampaignHubBootService.clearQuery`.',
      '`revealHubContent()` : scroll smooth vers `app-campaign-detail-tabs` si son haut est sous le `top` sticky de `.campaign-hub-tabs`.',
    ],
  },
  {
    version: '1.497',
    date: '2026-11-20',
    title: 'Carte : on se déplace enfin au doigt',
    player: [
      'Sur téléphone, après avoir choisi une civilisation sur la carte, vous pouvez la faire glisser au doigt pour explorer les alentours, comme une page.',
    ],
    tech: [
      '`eana-map-picker` réécrit : la carte zoomée défile nativement (`overflow: auto`, `touch-action: pan-x pan-y`, `scrollLeft/Top`) au lieu d’un pan JS par `transform`. Souris = drag via scroll ; 2 doigts = zoom ; pin = `click`.',
    ],
  },
  {
    version: '1.496',
    date: '2026-11-20',
    title: 'Carte : glisser au doigt après zoom',
    player: [
      'Sur téléphone, une fois un lieu choisi sur la carte, un doigt déplace bien la carte au lieu de faire défiler la page.',
    ],
    tech: [
      '`eana-map-picker` : `touchmove` capture `preventDefault` si zoomé (Chrome Android) ; `pointermove`/`pointerup` sur `window` ; lock overflow `.story-step-scroll` pendant le drag.',
    ],
  },
  {
    version: '1.495',
    date: '2026-11-20',
    title: 'Lieux et carte plus utilisables',
    player: [
      'Ajouter un lieu à une campagne ouvre un panneau au premier plan, plus caché derrière les onglets.',
      'La carte d’Eana laisse défiler la page ; une fois un lieu choisi, vous pouvez glisser pour voir le reste de la carte.',
    ],
    tech: [
      'Picker Atlas `fixed z-[70]` hors `.dg-hero` `overflow-hidden`. `eana-map-picker` : molette sans Ctrl = scroll page ; `touch-action: pan-y` à l’échelle 1 ; pan depuis les pins après zoom.',
    ],
  },
  {
    version: '1.494',
    date: '2026-11-20',
    title: 'Scénario : bandeau collé en bas',
    player: [
      'Dans la création de scénario, les boutons « Créatures » et « Composer l’aventure » restent collés en bas de l’écran, juste au-dessus de la barre, au lieu de flotter au milieu.',
    ],
    tech: [
      '`.story-wizard-shell` hauteur `100dvh - sticky-top - 3.5rem` (rail, pas le padding 4.75rem) ; `.story-step-scroll` ; nav `position: relative` pleine largeur. Scroll top → `.story-step-scroll`.',
    ],
  },
  {
    version: '1.493',
    date: '2026-11-20',
    title: 'Campagnes plus lisibles sur téléphone',
    player: [
      'La liste des tables est plus compacte : titre, rôle et actions, sans doubles infos.',
      'Dans une campagne, les onglets tiennent sur une seule rangée, collés en haut — plus de deuxième barre qui recouvrait le bas de l’écran.',
      'Le résumé et les boutons (ouvrir la table, etc.) prennent toute la largeur, plus faciles à taper.',
    ],
    tech: [
      'Hub : `.campaign-hub-tabs` grille `auto-fit` + `shortLabel` ; plus de barre `lg:hidden` `mobile-more-btn`. Liste : `.campaign-list-page`, cartes sans stats doublées `<sm`.',
      'Overview `space-y-6` mobile ; CTA `w-full sm:w-auto` ; prep subnav scroll horizontal `min-h-11`.',
    ],
  },
  {
    version: '1.492',
    date: '2026-11-20',
    title: 'Campagnes IA plus rapides, pseudo Google',
    player: [
      'Quand vous générez d’un coup la vie de plusieurs créatures, ça part en un seul lot au lieu d’attendre chacune l’une après l’autre.',
      'La rédaction de l’aventure relance moins souvent tout depuis le début si le texte est déjà jouable.',
      'À l’inscription Google, un pseudo déjà pris n’est plus modifié en silence : il faut en choisir un autre, pour que vous connaissiez votre nom.',
    ],
    tech: [
      '`generateAllBackstories` → `POST /generate-creature-stories-batch` (secours 1-à-1). Plus de retry HTTP 502/504 sur `POST /generate-adventure`.',
      '`LooksProfessional` : ≥ 3 sections `**Titre**` (plus le regex Accroche 30 car. sans `*`). Chaîne aventure Groq : primary + fallback, plus `groq/compound`.',
      '`POST /auth/google` : plus de suffixe aléatoire ; `AuthHelpers.DisplayNameTakenMessage`. Front `extractFastEndpointsError` (login / register / settings).',
    ],
  },
  {
    version: '1.491',
    date: '2026-11-20',
    title: 'Téléphone : Table, Héros, Codex, Guide, Plus',
    player: [
      'En bas du téléphone : Table, Héros, Codex, Guide, puis Plus.',
      'Plus s’ouvre en tiroir depuis le bas à droite, collé au-dessus de Plus, et s’arrête avant le haut de l’écran.',
      'La lettre des messages est en bas à droite, juste au-dessus de la barre.',
      'Plus d’engrenage à côté du nom.',
    ],
    tech: [
      'Rail `bottom-nav-guide` → `/guide` ; plus de `bottom-nav-notifications` / `bottom-nav-account`.',
      'Plus : tiroir `right-0` ancré `bottom` rail, `max-h` hors header, pas `top-0`. `plusSheetLinks` + compte. Logout `mdi:logout`.',
      'FAB messages `max-lg:mb-[calc(3.5rem+safe)]` ; `body.dg-mobile-sheet-open` masque les FAB.',
    ],
  },
  {
    version: '1.490',
    date: '2026-11-20',
    title: 'Couleurs de profil : aucune, blanc, or…',
    player: [
      'Derrière votre logo de profil, vous pouvez ne choisir aucune couleur (fond transparent), ou du blanc, de l’or, de l’ardoise, du rouge, du cyan…',
    ],
    tech: [
      '`PROFILE_ACCENTS` : `none`/`white`/`slate`/`gold`/`red`/`crimson`/`lime`/`cyan`/`indigo` ; `accentSurfaceClass`.',
      'API `UserProfileHelper.AccentColors` aligné ; `AccentColor` max 24.',
    ],
  },
  {
    version: '1.489',
    date: '2026-11-20',
    title: 'Codex : ajouter à la table seulement si ça marche',
    player: [
      'Dans le bestiaire, « Ajouter à la table » n’apparaît que si une session MJ est ouverte, et « Ajouter à une rencontre » seulement si vous avez ouvert une campagne.',
      'Plus de message rouge si vous consultez juste une fiche : les boutons sont absents tant qu’ils ne servent à rien.',
    ],
    tech: [
      '`showCodexAddToTable` / `showCodexAddToEncounter` ; dock `persistedCampaignId` uniquement si `isOwner`.',
      'Fiche `creature-by-id` : plus d’astuce hub ni d’erreur « ouvrez une campagne ».',
    ],
  },
  {
    version: '1.488',
    date: '2026-11-20',
    title: 'Héros, agenda et icônes du téléphone',
    player: [
      'Sur téléphone, le deuxième bouton en bas ouvre vos héros, plus un personnage en cours de création.',
      'Les points d’étape de la forge restent visibles : plus de boule coupée sur le bord gauche.',
      'Dans une campagne, l’onglet Calendrier s’appelle Agenda. Les raccourcis (Documents compris) ne débordent plus d’une grande image.',
      'La bulle Messages est une lettre, distincte de la session en cours. L’engrenage des paramètres est de retour.',
    ],
    tech: [
      'Rail `bottom-nav-heroes` → `/characters` (plus `bottom-nav-forge` → `/create`).',
      '`visibleCampaignHubTabs` : label `Agenda` ; onglets `overflow-hidden` + `campaign-hub-tab-*`.',
      '`resolvePaintedIcon` : ne peint plus `mdi:*` (engrenage, lettre). `paintIconifyHost` : `width="16"` → `16px`, host borné.',
      'Dock messages : `mdi:email-outline` / `mdi:pencil-outline`. Forge stepper `pl-3`.',
    ],
  },
  {
    version: '1.487',
    date: '2026-11-20',
    title: 'Classes du Codex : vrais visages',
    player: [
      'Le druide n’est plus une botte de paille : c’est un homme des bois, couronne de feuilles et oiseau sur l’épaule.',
      'Chaque classe a un visage qui se comprend tout seul : magicien au chapeau, paladin en armure sainte, rôdeur et son faucon, moine, sorcier au pacte, ensorceleur qui fait jaillir la magie, lettré parmi ses livres, barde, barbare.',
      'Dans le bestiaire, druides et chamanes ont ce même visage de la nature ; un magicien n’est plus habillé en forestier.',
      'Les peuples aussi : un elfe n’est plus un arc, un nain n’est plus une hache, un gnome n’est plus un engrenage — chacun a un visage de son peuple.',
      'Méduse, géant, coffre-mimique, épée volante, homoncule, aristocrate, méphite, assassin et bandit ont chacun un portrait qui se lit tout seul.',
      'La compétence Nature et le peuple des bois d’Ellérina montrent une forêt vivante, plus une botte de foin.',
      'Gladiateur, chaîne animée, azer (nain de bronze à la crinière de feu) et tapis étouffant ont aussi leur propre visage.',
      'Le roturier n’est plus une silhouette vide : c’est un villageois au gourdin. La Maison a un vrai visage de maison hantée, pas une épée.',
      'Ulkani cornus, doppelgänger / Mille visages, assangui, sauterelle süiri, glaçanglot, glashurle, réprouvé et familier kaani ont chacun un portrait qui se lit tout seul.',
      'Le dragon d’agate est vert émeraude, plus brun ni or.',
      'Ez’Galwyn est une elfe noire, Süi Adaçayi un seigneur de la steppe, l’ikhworg un worg d’orage, delsednae et talsednae des célestes d’hiver — plus un visage générique.',
      'La tarasque n’est plus un basilic, le schatz plus un caillou, le magmatique plus une flamme toute seule : chacun a sa tête.',
      'Pomoshch est un petit renard blanc aux yeux turquoise, le garde sacré un soldat de temple, l’espion un capuchon — plus un ange ou une épée.',
      'Remorhaz, bulette et cocatrice ont aussi chacun leur bête, plus le même gros lézard pour tout le monde.',
      'Hibou, corbeau, vautour, griffon, hippogriffe et ours-hibou ont chacun leur bête, plus le même aigle pour tout le monde.',
      'La gelée ocre n’est plus un loup. Chevalier, champion et guerrier tribal ont chacun leur visage, plus la même épée.',
      'Garde, soldat d’élite et vétéran ne partagent plus la même épée. Le fanatique n’est plus un prêtre calme, l’archiprêtre a sa mitre.',
      'Golem de chair, golem de fer et armure animée ont chacun leur corps. Bantu est un diable insecte, plus un loup. Le faucon n’est plus un aigle.',
      'Golem d’argile et golem de pierre ont chacun leur matière. L’adorateur n’est plus le même visage que le prêtre de temple.',
      'Askinos est un seigneur insecte pâle, Kûshu un diable de glace, Kentigern un seigneur vampire — plus le même diable rouge ou le même vampire.',
      'Arslanikh est un vrai lion de steppe, Tssikrreta une reine de feu, Gadaí un chat-paon — plus un chaton, un lézard ou une fée humaine.',
      'Goule, blême, morhâve, spectre, inane, loup-garou, worg, minotaure, smilodon et ours polaire ont chacun leur tête.',
      'La liche n’est plus un crâne. Les sünsutaas sont des fantômes de fumée, l’âme-en-peine un linceul — plus le même fantôme rond.',
      'Kobold, hobgobelin et gobelours ont chacun leur tête, plus le même gobelin. Le rat-garou n’est plus un rat. L’élan n’est plus un daim.',
      'Le zombie ogre et le zombie harro (ibex mort) ne sont plus le même cadavre humain.',
      'Poney, renne, belette, blaireau, salamandre, Itelgini, Synthia, géant du givre, berserker sacré et destrier squelette ont chacun leur tête.',
      'Les orcs ne portent plus un visage d’ogre.',
      'La brute n’est plus un bandit au bandeau. Le baron du crime et le chef de bande ont chacun leur tête.',
      'Le squelette de minotaure et le squelette de géant ne sont plus un crâne humain.',
      'Dans Compte, chaque portrait du bestiaire peut servir de logo de profil — cherchez un nom et cliquez.',
      'À la table, Combattre n’est plus un bouton en double. Le calendrier s’ouvre aussi pour un joueur (RSVP). L’accueil MJ mène au guide en deux clics.',
    ],
    tech: [
      '`CLASS_ICONS` : plus `herb`/`hay` pour `cls-druide` ; portraits `ui-druid/wizard/paladin/ranger/monk/warlock/sorcerer/scholar/bard/barbarian`.',
      '`getCreatureIcon` : `druide`/`chamane` → `druid` ; `sorcier` → `warlock` ; `paladin` dédié ; `hayWord(ange)` (plus Doppelgänger).',
      '`SPECIES_ICONS` + `ui-elf/dwarf/halfling/gnome/human/dragonborn/tiefling/orc/halfelf` ; Forge `getIconForSpecies` + `sp-merosis`.',
      'PNJ/monstres : `medusa/giant/mimic/flying-sword/homunculus/noble/mephit/ninja→assassin/angry-face→bandit` ; `gladiator`, `living-chain`, `azer`.',
      '`skill-nature` + `civ-ellerina` : `evergreen-tree` → `ui-nature.png` (plus `herb`/`adv-hay`).',
      'Vague 6 : `roturier`/`ulkan`/`la maison`/`doppelg`/`ravageur`/`assangui`/`suiri`/`glacanglot`/`glashurle`/`reprouve`/`familier` ; `ui-commoner/ulkan/hauntedhouse/shapeshifter/assangui/locust/icewraith/icewarden/revenant/familiar`.',
      '`ui-dragon-agate.png` : écailles vertes (plus or). Vague 7 : `drow`/`galwyn`, `adacayi`/`kartacol`, `ikhworg` avant `worg`, `delsednae`/`talsednae`.',
      'Vague 8 : `tarasque`/`schatz`/`magmatique`/`pomoshch`/`garde sacre`/`remorhaz`/`bulette`/`cocatrice`/`spy` ; `celeste` (hors ange nommé) → `ui-celestial`.',
      'Vague 9 : `hibou`→`owl`, `corbeau`→`raven`, `vautour`→`vulture`, `griffon`/`hippogriffe`, `ours-hibou` avant `ours`, `gelee`→`ochre-jelly` (cube reste `microbe`/`ui-slime`) ; `chevalier`→`knight`, `champion`/`tribal` avant `guerrier`.',
      'Vague 10 : `bantu` avant `fielon` ; `faucon`→`falcon` ; `armure animee`/`golem+chair`/`golem+fer` ; `fanatique`/`archipretre` ; `soldat+elite`/`veteran`/`hayWord(garde)` après `garde sacre` ; `azer` toujours avant `veteran`.',
      'Vague 11 : `kentigern` avant `vampire` ; `arslanikh`/`lion` avant `chat` ; `tssikrreta` avant `salamandre` ; `gadai` avant `fee` ; `askinos`/`kushu` avant `diable` ; `golem+argile`/`pierre` ; `adorateur`/`ecclesiast`.',
      'Vague 12 : `goule`/`bleme`/`morhave` ; `spectre`/`inane` ; `loup-garou`→`werewolf`, `worg` avant `loup` ; `minotaure` ; `smilodon` ; `polaire` avant `ours`.',
      'Vague 13 : `liche` avant `squelette` ; `sunsutaa`/`ame-en-peine` avant `fantome` ; `gobelours`/`hobgobelin`/`kobold` avant `gobelin` ; `rat-garou` avant `rat` ; `elan` avant `gregaire` ; `harro`/`zombie+ogre` avant `zombie`.',
      'Vague 14 : `poney`/`renne` ; `belette`/`blaireau` ; `salamandre` ; `itelgini` ; `synthia` ; `givre`→`frost-giant` ; `berserker+sacre` ; `squelette+destrier` ; `hayWord(orc)`→`orc` (plus `ogre`).',
      'Vague 15 : `hayWord(brute)`→`thug` ; `baron`→`crime-baron` ; `chef de bande`→`gang-leader` ; `squelette+minotaure`/`geant` avant crâne générique.',
      'Avatars : `PROFILE_AVATAR_OPTIONS` = classiques + tous les `ui-*` ; `app-profile-avatar` / profil / réglages via `app-codex-glyph`.',
      'E2E nightly : `play-next-action-cta`/`dock-combat` ; onboarding `Guide MJ` ; handouts `/Aucun document/` ; `clampHubTabsForViewer` garde `calendar` joueur ; forge un seul `Valider et continuer`.',
    ],
  },
  {
    version: '1.486',
    date: '2026-11-19',
    title: 'Portraits du Codex',
    player: [
      'Sur téléphone, le bouton retour ferme d’abord la conversation, puis la fenêtre des messages — plus besoin de quitter l’appli.',
      'Le chameau n’a plus une tête de dragon : c’est bien un chameau. Aigles, corbeaux et faucons ont un portrait d’oiseau, et non plus le dragon vert.',
      'Les autres bêtes (mule, vautour, griffon, lion…) ont un portrait d’animal, et non plus le dragon par défaut.',
      'Les portraits du chameau et de l’aigle n’ont plus de carré noir autour, et les listes du Codex n’ont plus de bande noire derrière l’image.',
      'Les araignées ont une vraie araignée, les arbres animés un arbre hanté, et l’archidruide un sorcier — plus un gobelin ou une botte de foin.',
      'Le bestiaire n’emprunte plus le même loup ou le même gobelin pour tout : ours, chats, cerfs, rats, chauves-souris, lézards, golems, vampires, fantômes, diables, anges, orcs, vases, insectes, basilics, gargouilles, prêtres et guerriers ont chacun un portrait qui leur ressemble.',
      'Les dragons ont un portrait de leur couleur : argent, blanc, cuivre, agate — plus le même vert pour tout le monde, et plus de carré noir autour de la tête.',
    ],
    tech: [
      '`FriendChatDockService` : 2 `pushState` (`#dg-chat`, `#dg-chat-thread`). Back : fil → liste → close. Plus de `rearmHistory` à 1 entrée.',
      '`getCreatureIcon` : `chameau`/`mule`/`âne` ; catégorie `divers` → `paw-prints` (plus `dragon`).',
      '`resolvePaintedIcon` : `camel` → `mnt-camel.png`, oiseaux → `ui-eagle.png` (plus `ui-dragon.png`).',
      '`mnt-camel.png` / `ui-eagle.png` : fond noir opaque → alpha. `.dg-entry-art` : plus de fond `rgba(12,16,22)`.',
      '`spider` → `ui-spider.png` ; `arbre` → `ui-tree.png` ; `druide`/`chamane` → `man-mage`/`ui-mage.png`.',
      'Portraits famille `ui-bear/cat/boar/deer/goat/ox/rat/fox/bat/lizard/golem/vampire/zombie/ghost/devil/angel/ogre/slime/insect/warrior/basilisk/gargoyle/priest/fairy`. Faux positifs : `chevalier`≠cheval, `gobelours`≠ours, `schatz`≠chat.',
      '`dragonIconForHay` + `ui-dragon-silver/white/copper/agate.png` ; EXACT `fluent-emoji:dragon-*` ; fond noir opaque → alpha (flood coins, chroma).',
    ],
  },
  {
    version: '1.485',
    date: '2026-11-19',
    title: 'Nom en haut, plus de burger',
    player: [
      'En haut de l’écran, le nom complet « Dragons Generator » reste visible, un peu plus petit sur téléphone.',
      'Plus de bouton menu en haut à droite, même dans la forge : Table, Forge, Codex, Compte et Plus restent en bas. Sur un petit écran, ce sont seulement les icônes.',
      'Le menu Plus ne recopie plus le Codex ni le compte : seulement ce qui n’est pas déjà en bas (héros, donjons, guide, agenda, amis…).',
    ],
    tech: [
      'Navbar brand : titre unique `text-[13px] sm:text-lg`. Plus de `nav-hamburger`. Rail `mobile-bottom-nav` aussi sur `forgeRoute`. Labels rail `hidden sm:block`. Sheet Plus : plus de catalogue Codex / profil / login (déjà rail ou `/codex`). `wizard-step-nav` / récap décalés du rail.',
    ],
  },
  {
    version: '1.484',
    date: '2026-11-19',
    title: 'Avertissement SSH de déploiement',
    player: [],
    tech: [
      '`appleboy/ssh-action@v1.2.5` : suppression de `script_stop` (input retiré). Les scripts SSH ont déjà `set -euo pipefail`.',
    ],
  },
  {
    version: '1.483',
    date: '2026-11-19',
    title: 'Lint et ouverture de table',
    player: [
      'Ouvrir une session depuis le hub de campagne reste le même geste, sans confusion avec d’autres boutons de la page.',
    ],
    tech: [
      'E2E `campaign-play-smoke` : `data-testid="hub-open-play"` (overview only) — plus de strict-mode sur 2 CTA.',
      'ESLint unused-vars (specs + `RawSubclassCatalog` + `ExtendedProgressionLevel`) ; `ng lint` `maxWarnings: 0`.',
    ],
  },
  {
    version: '1.482',
    date: '2026-11-19',
    title: 'CI et table plus stables',
    player: [
      'Rien de visible côté table : le menu du bas n’empêche plus d’ouvrir une session de jeu.',
    ],
    tech: [
      'E2E `campaign-play-smoke` : CTA hub `getByRole(button, Ouvrir la table|Entrer en session)` au lieu de `getByText(/Table/)` (collision `bottom-nav-campaigns`).',
      'Karma : couverture branches des familles `PAINTED_ICON_GROUPS` + `tidyPlayerFacingCopy` serment.',
      'Actions Node 24 : `dorny/paths-filter@v4`, `docker/setup-buildx-action@v4`, `docker/login-action@v4`, `docker/build-push-action@v7`, `actions/upload-artifact@v6`, `appleboy/ssh-action@v1.2.5`, `browser-actions/setup-chrome@v2.2.0`.',
    ],
  },
  {
    version: '1.481',
    date: '2026-11-19',
    title: 'Codex peint, listes plus lisibles',
    player: [
      'Chaque créature du bestiaire a une petite image qui lui ressemble (vampire, dragon, gobelin, aigle, golem…) au lieu du même dragon partout.',
      'Les listes, les fiches et le choix d’adversaires à la table reprennent la même icône.',
      'Dans l’arsenal, les armures ne partagent plus toutes le même casque : cuir, mailles, plaques, bouclier, peau… ont chacun leur image. Les armes aussi (arc, hache, dague…).',
      'Les armures de l’arsenal sont toutes du même style peint (tunique, cuir, mailles, plaques, bouclier).',
      'Les armes, outils et objets courants de l’arsenal reprennent le même style peint (épées, arcs, haches, marteaux, grimoires…).',
      'Les portraits n’ont plus de carré noir ; un objet n’emprunte l’image d’un autre que s’il y ressemble vraiment (un sac n’est plus une tunique).',
      'Les petits objets du kit ont aussi leur image : billes, bélier, barde, cordes, selles, pièges, outils d’artisan… plus le même symbole pour tout.',
      'Le ceste n’est plus un gant de boxe : c’est un poing bandé, plus proche de l’arme.',
      'Lances, javelines et piques ne sont plus des épées croisées : elles ont une hampe pointue. Trident, filet, fléchettes et souffle suivent aussi l’objet.',
      'Le trident reprend le même style peint que les autres hampes.',
      'Sur une fiche d’arme, on lit « guerre (mêlée) » plutôt que le nom technique anglais.',
      'Les cartes de l’arsenal n’écrivent plus deux fois la même catégorie : en dessous du nom, une courte description de l’objet.',
      'Sarbacane, propulseur, fléchettes, serpe et pic de guerre reprennent le même style peint que les autres armes.',
      'Sarbacane et propulseur ne sont plus un gourdin : ce sont des bâtons de bois, dans le même style peint que le reste de l’arsenal.',
      'Ceste, filet et fouet ont chacun leur vraie image d’arme (poing bandé, filet, fouet), plus une armure ni un nœud.',
      'Le kit d’aventure a des images d’objets : sac, corde, torche, lanterne, bélier, billes, piège, selle… plus des pictogrammes.',
      'Les tuiles de catégories de l’arsenal (armes, armures, montures, outils, véhicules, services) ont de vraies images, plus des pictogrammes.',
      'Montures, véhicules, outils et services de l’arsenal ont aussi des portraits d’objets.',
      'Le Codex et le reste du site ont des portraits peints à la place des pictogrammes (grimoire, bestiaire, classes, menus…).',
      'Les listes du Codex (sorts, classes, créatures, arsenal) sont plus compactes : portrait à gauche, moins de cadres, titres lisibles.',
      'Sur l’accueil, les nouveautés passent après le chemin vers Eana, pour laisser la table et le guide d’abord.',
      'Les menus et boutons crient moins : moins de tout-en-capitales. Un sort en action bonus s’écrit en français.',
      'Les fiches (sort, classe, créature) reprennent le même style que les listes : plus de cadres criards, une ligne de méta.',
      'La forge montre une barre de progression plutôt qu’une rangée de pastilles. Sur téléphone, Table, Forge, Codex et Compte sont en bas d’écran.',
      'Les textes d’aptitudes ne parlent plus de colonnes techniques. Quatre javelines s’écrivent « 4× javeline ».',
      'Les fiches n’affichent plus « Échap pour fermer ». Le pied de page tient sur une ligne : mentions, liens, version.',
      'Sur téléphone, le menu est un onglet Plus en bas d’écran. Le bouton en haut à droite n’apparaît plus que dans la forge.',
    ],
    tech: [
      '`getCreatureIcon` (nom → type → catégorie) sur `creature-by-id`, listes, `creature-book-page`, `select-creatures-step`, setup combat Codex.',
      '`resolvePaintedIcon` + `installPaintedIconify` (hook `iconify-icon`) : tous les `fluent-emoji:*` → `/assets/equipment/ui-*.png` (familles). CodexGlyph utilise le même map. Tuiles Codex / classes / sorts / bestiaire inclus.',
      'Listes Codex : classes `.dg-entry` / `.dg-page-title` / `.dg-section`. `tidyPlayerFacingCopy` dans `class-data.adapter`. Rail `mobile-bottom-nav` (`grid-cols-5`, `bottom-nav-more`). Burger header seulement si `forgeRoute()`. Panneau `mobile-more-sheet` overlay. Pied `site-footer` une ligne ; plus de hint Échap dans `CodexDetailShell`.',
      'Bundle Iconify : relancer `npm run icons:bundle` (cwd WEB) pour les nouveaux `fluent-emoji:*`.',
    ],
  },
  {
    version: '1.480',
    date: '2026-11-18',
    title: 'Fiches Codex plus lisibles',
    player: [
      'Plusieurs sorts du grimoire n’affichent plus de bouts de texte parasites ni le sort suivant collé dessous.',
      'Feuille morte a retrouvé sa vraie montée de puissance ; Clairvoyance, Clone, Métal brûlant, Verrou du mage et Résurrection se lisent d’un bout à l’autre.',
      'Sur une fiche de créature, les en-têtes vides (« les souffles suivants : », « handicaps suivants : ») ne s’affichent plus ; le lore ne s’arrête plus sur une phrase coupée.',
    ],
    tech: [
      '`normalizeSpellDescription` : préfixe `, icon, and`, cartes collées (`## … du Xe niveau`), `peelHigherLevels`.',
      'JSON Spells : `spl-arme-psychique`, `spl-feuille-morte`, `spl-clairvoyance`, `spl-clone`, `spl-metal-brulant`, `spl-verrou-du-mage`, `spl-resurrection`, `spl-resurrection-supreme`.',
      'Bestiaire : `creatureBlockBody` / `tidyCreatureLore` sur `creature-by-id` et `creature-book-page` ; traits vampire / bandit vampirien.',
    ],
  },
  {
    version: '1.479',
    date: '2026-11-18',
    title: 'Forge plus claire, accueil selon le rôle',
    player: [
      'À l’étape Classe, un fil d’étapes indique où vous en êtes (classe, style, spécialisation, options) et le bouton de confirmation suit le choix en cours.',
      'À l’étape Magie, les compteurs restent visibles en haut, vous pouvez filtrer par niveau de sort, et un tap sur « encore X sorts » vous y emmène.',
      'Le récapitulatif affiche nom, espèce, classe et sorts ; un bouton permet de revenir donner un nom ou revoir les sorts s’il en manque.',
      'Sur l’accueil, MJ ou joueur : les gros boutons suivent votre rôle (table d’abord, ou forger d’abord). Vous pouvez le dire même avant de vous connecter.',
    ],
    tech: [
      'Wizard : `classStepPhaseTrail` / `classStepConfirmLabel` ; magie `spellLevelFilter` + barre sticky `magic-filter-bar` ; récap `recapHighlights`.',
      'CI : workflow `e2e-nightly.yml` (cron 03:00 UTC) — suites `e2e:ci:nightly:{forge,social,combat,campaign}`. Action e2e : artifact Playwright + `E2E_GLOBAL_TIMEOUT_MS`.',
      'Accueil : `homeHeroCtas` + `dragons-guest-audience` ; GET guide-preferences reprend le choix visiteur si `audience` serveur est encore vide.',
    ],
  },
  {
    version: '1.478',
    date: '2026-11-18',
    title: 'Types JSON sans casts',
    player: [],
    tech: [
      'Plus de `as any` / `as unknown` : factories `testClass`/`testSpell`/`testLanguage`/`testCharacter`, `ClassChoicePool` sur `CharacterClassData`, catalogue équipement `toEquipmentCatalogRows`, adapters JSON via `Array.isArray` / `isRecord`.',
      'Build prod Docker : `gameIdLabels` accepte `string | string[]`, statut de session optionnel, templates catalogue (classe / historique) en chaînage optionnel.',
      'CI : jobs API / web / e2e en parallèle, PR sans deploy, images GHCR puis pull VPS (fallback `--build`). Deploy SSH non annulé. Docker web : `npm ci`.',
    ],
  },
  {
    version: '1.477',
    date: '2026-11-18',
    title: 'Connexion plus claire, tests et e2e',
    player: [
      'À la connexion, le message d’erreur reste court : email ou mot de passe incorrect.',
      '« Mot de passe oublié » est juste sous le champ mot de passe.',
      'Le bouton Google et « Créer un compte » sont plus visibles, sur le modèle d’une page de connexion classique.',
    ],
    tech: [
      'Login : plus de `withGoogleLoginHint` sur l’erreur mot de passe ; lien forgot sous le champ ; CTA register outline + GSI `outline`/`pill`.',
      'Lint : imports morts (auto-build specs, builder, modèles).',
      'Karma : specs kit / derived / creation / auto-complete / hub-view / wizard steps / hub-write / evening-map (~91,8 % branches, seuil toujours 90 %).',
      'CI : jobs `e2e-forge` et `e2e-table` en parallèle (`e2e:ci:forge` / `e2e:ci:table`, action `.github/actions/e2e-run`). Playwright `workers: 2` aussi en local.',
    ],
  },
  {
    version: '1.476',
    date: '2026-11-18',
    title: 'Table, forge et second MJ',
    player: [
      'À la table, vous pouvez déplacer votre propre pion sur la carte de la soirée, sans attendre le MJ.',
      'Un second MJ peut diriger la table comme le MJ principal.',
    ],
    tech: [
      'Vague 1 : modèles campagne fendus (`campaign-combat` / `session` / `handout` / `notebook` / `schedule`), barrel `campaign.ts`. `CampaignPlayPersistService` (PUT + PATCH live-table).',
      'Vague 2 : `character-auto-build/` par phase, barrel `character-auto-build.util.ts` ; brouillon forge `character-builder-draft.util` ; multiclasse `progression-multiclass.util` ; filtres magie / outils `magic-spell-filter` / `skills-choice`.',
      'Vague 3 : coords fiche PDF `character-sheet-pdf-coords.config` ; dessin `pdf/pdf-sheet-draw|pages|grimoire`, service orchestrateur.',
      'Admin : `admin.types.ts`, onglets `admin-stats` / `admin-tickets` / `admin-ops` / `admin-mails` / `admin-users`. Classe forge : `class-step.types.ts`.',
      'Progression : `progression-choices/` (extract, proficiencies, subclass-bonus, senses, spells, picks). Savoirs : `skills-tool-catalog.util` + `skills-step.types`. Magie : `magic-step.types`.',
      'Vague 4 : partials `HomeAndCampaignFeatureTests.Invites` / `FriendSupportIntegrationTests.Support`.',
      'Forge : carte commune `app-forge-flip-card` (classe / espèce) ; apply classe `class-step-apply.util` ; panneaux savoirs (`skills-*-panel`) et magie (`magic-caster-tabs`, `magic-arcanum-panel`).',
      'Builder : dérivés HP/CA/initiative `character-builder-derived.util`. Specs `character-auto-build/*.spec.ts` et `character-wizard-validation/*.spec.ts`.',
      'Validation wizard fendue (`character-wizard-validation/` racial / magic / steps). Mutations forge `character-builder-creation.util`. Specs progression à côté des modules (`subclass-bonus`, `extract`, `progression-multiclass.util.spec`).',
      'MailHog local : port hôte 8025 seulement ; SMTP 1025 reste interne au réseau Compose (`Smtp__Host: mailhog`).',
      'Chrome initial : navbar `@defer (on immediate)`, footer/docks/dialogs `@defer (on idle)`.',
      'Forge : `magic-step-theme.util`, `species-step.types`, `wrapCarouselOffsetPx`, `toggleSkillIdInList`.',
      'Modèle perso fendu (`character-ability` / `refs` / `features` / `sheet` / `spellcasting` / `personality` / `hero` / `creation`), barrel `character.ts`.',
      'Pion joueur : `canControlTableToken`, `placeEveningToken` + PATCH live-table `CanPatchLiveTable` / `restrictToActor`.',
      'Tests : `HomeAndCampaignFeatureTests.{Home,Play,Initiative,Characters}`, e2e `helpers/campaign/*`, `coverage-margin/`.',
      'Forge : carrousel commun `forge-carousel.util` (classe / espèce) ; restore magie `magic-step-restore.util` ; mutations builder `character-builder-kit.util` ; savoirs `toggleSkillIdInList`.',
      'Co-MJ : `campaignIsTableDm` (owner ou `role===dm`) sur play store, combat-state, onglets hub.',
      'Tests : `steps-complete.spec`, pion joueur e2e + `Player_patch_live_table_moves_own_pawn_not_map`.',
      'Carac : `ABILITY_POINT_COSTS` / `DEFAULT_ABILITY_SCORE` uniques (`character-ability`, réexport `character-creation`).',
      'Magie : persist `magic-step-persist.util` (confirm). E2E : `uniqueOwnerSession` (plus le seed 20 campagnes).',
      'Live-table : colonne `Campaigns.LiveTableJson` (migration `027`) + `CampaignLiveTableStore` Read/Write (initiative/combat/chat extraits). DDL `DEFAULT \'\'` (pas `{}` : EF format).',
      'E2E table : titre `Table de jeu · Échap pour quitter`.',
    ],
  },
  {
    version: '1.475',
    date: '2026-11-17',
    title: 'Table hors sync, pions légers, Google et guide',
    player: [
      'Si la synchro live coupe, la table continue de se mettre à jour toute seule, aussi pour le MJ.',
      'Déplacer un pion n’alourdit plus toute la soirée.',
      'Connexion : un e-mail Google différent de votre compte, c’est un autre compte — le site le dit clairement.',
      'Le guide a une fiche pour chaque peuple jouable, chaque classe, et plus de voies (sous-classes).',
    ],
    tech: [
      '`playSoftPollMs` / `hubSoftPollMs` : poll MJ si SignalR down.',
      '`PATCH /me/campaigns/{id}/live-table` + `TryPatchLiveTable` (pions / carte / positions combat).',
      'Hint Google deux comptes (`GOOGLE_TWO_ACCOUNT_HINT`). Guide 1.7 : 9 espèces, sous-classes par classe.',
    ],
  },
  {
    version: '1.474',
    date: '2026-11-17',
    title: 'Guide : la soirée plus claire',
    player: [
      'Le guide explique comment ouvrir une table, afficher la carte de soirée, et où générer un donjon sans quitter le jeu.',
      'Une fiche FAQ répond aussi au compte Google (mot de passe, suppression) et à « où est la carte pendant la session ».',
    ],
    tech: [
      '`guide-content` 1.6 (17 nov. 2026) : table audience all, FAQ `faq-carte-soiree` / `faq-google-mdp`, journal `news-carte-soiree`.',
      'Livrets en ligne : aperçus Table / Ce soir mis à jour.',
    ],
  },
  {
    version: '1.473',
    date: '2026-11-17',
    title: 'Donjon depuis la table',
    player: [
      'Le MJ peut générer ou importer un donjon sans quitter la table de jeu.',
      'La première carte créée devient celle de la soirée, visible pour tout le monde.',
    ],
    tech: [
      'Hub : `setTab(maps)` si campagne pas encore chargée (plus de fallback pré-tirés).',
      '`openPlayMapStudio` + `app-campaign-dungeon-maps` toujours sur l’onglet Donjon `/play`.',
      'Nouveau donjon : `assignSessionMap` auto si `activeMapId` vide. `mapsAutoAction` 8 s.',
    ],
  },
  {
    version: '1.472',
    date: '2026-11-17',
    title: 'Carte de la soirée',
    player: [
      'Pendant la table, le donjon choisi pour la soirée s’affiche pour tout le monde, pas seulement pendant un combat.',
      'Le MJ pose et déplace les héros (avec leur portrait) sur cette carte.',
      'Si aucune carte n’est encore choisie, le MJ a un raccourci pour en afficher une.',
    ],
    tech: [
      '`CampaignSession.tablePawns` + `activeMapId` ; `ensureEveningPawns` / `placeEveningToken`.',
      '`app-play-battle-map` hors onglet Combat ; tokens hors combat depuis tablePawns.',
      '`mergeRemoteLiveTable` sync tablePawns ; FilterForPlayerView conserve tablePawns.',
    ],
  },
  {
    version: '1.471',
    date: '2026-11-17',
    title: 'Présence, soirée et portraits',
    player: [
      'Pendant une session, vous voyez qui est connecté et qui est vraiment à la table.',
      'Côté joueur, la page de campagne devient « Ce soir » : table ouverte, dernier récit, documents et héros.',
      'Si votre personnage a un portrait, il apparaît sur le pion à la table.',
    ],
    tech: [
      'SignalR `presenceUpdated` + `JoinCampaign(campaignId, surface play|hub)`.',
      'Hub joueur : onglets Ce soir / Documents / Héros ; `lastPlayerRecap`.',
      'Import party copie `tokenImageUrl`/`portraitImageUrl` sur le combatant ; `app-play-pawn` imageUrl.',
    ],
  },
  {
    version: '1.470',
    date: '2026-11-17',
    title: 'Compte Google : mot de passe et suppression',
    player: [
      'Si vous vous connectez avec Google, vous pouvez choisir un mot de passe dans Paramètres → Sécurité, sans en connaître un actuel.',
      'Vous pouvez aussi supprimer votre compte dans Paramètres → Données en tapant votre email, sans mot de passe.',
    ],
    tech: [
      'UserDto.googleLinked depuis AppUser.GoogleSubject.',
      'POST /auth/change-password : currentPassword optionnel si GoogleSubject.',
      'DELETE /auth/me : confirmEmail suffit pour un compte Google (sinon currentPassword).',
    ],
  },
  {
    version: '1.469',
    date: '2026-11-17',
    title: 'La table en ligne devient une scène',
    player: [
      'En session en ligne, un bandeau dit ce qu’il faut faire, avec un sablier quand vous attendez.',
      'Un fil « Ce qui se passe » raconte la scène, les coups et les messages — le MJ peut annoncer un événement.',
      'Petits bonhommes pixel sur la table (pack Kenney, libre). L’accueil propose « Rejoindre la table » si une soirée est ouverte.',
    ],
    tech: [
      'Table online : `stageEvents`, sablier `waitingOnTable`, `announceSceneBeat` via `tablePin`.',
      'Sprites CC0 Kenney Tiny Dungeon `public/sprites/kenney-tiny-dungeon/`. `GET /me/home-summary` + `liveTable`.',
      'Hub : prochaine action aussi pour le MJ. Copy joueur sans jargon `/play`.',
    ],
  },
  {
    version: '1.468',
    date: '2026-11-17',
    title: 'Rechargement franc après une mise à jour',
    player: [
      'Quand le site a été mis à jour, une bannière propose de recharger — vous n’êtes plus coincé sur une ancienne page.',
      '« Plus tard » masque la bannière une heure ; elle revient ensuite si la nouvelle version est toujours là.',
    ],
    tech: [
      '`PwaLifecycleService` : `checkForUpdate` toutes les 5 min + onglet visible ; `unrecoverable` → reload.',
      'Recharger : `activateUpdate` puis `clearAppCaches` (unregister SW + Cache Storage) avant `location.reload`.',
      'Snooze 1 h `localStorage` `dg-pwa-update-snooze`. SW `registerWhenStable:5000`.',
    ],
  },
  {
    version: '1.467',
    date: '2026-11-17',
    title: 'Admin : disque, charge et file support',
    player: [],
    tech: [
      'Stats : `hostDisk*` + `load1/5/15`, `supportDesk` (à traiter / attente joueur / catégories / plus ancien).',
      'Desk tickets : file « À traiter » par défaut, recherche, tri du plus ancien, pastille d’attente, tickets > 48 h en orange.',
      '`GET /admin/support/tickets` : `lastFromStaff`. `SupportDeskStats` + `/proc/loadavg` / `DriveInfo("/")`.',
    ],
  },
  {
    version: '1.466',
    date: '2026-11-17',
    title: 'Admin : observabilité serveur et IA',
    player: [],
    tech: [
      'Admin Statistiques : RAM VPS (`/proc/meminfo`), RAM cgroup API, CPU, uptime, trafic HTTP (depuis restart), tokens IA persistés.',
      '`GET /admin/stats` : `server` (`hostMemoryTotalBytes`/`hostMemoryAvailableBytes`, `http`, tokens). Migration `026_ai_generation_tokens`.',
      '`HttpRequestMetricsMiddleware` + `HostResourceSampler` ; `AiGenerationLogs` colonnes tokens/modèle/latence.',
    ],
  },
  {
    version: '1.465',
    date: '2026-11-17',
    title: 'Support : pastilles de statut alignées',
    player: [
      'Sur Support, les étiquettes Ouvert / En cours / Fermé ont le même format — plus de « Le support consulte » en gros bandeau.',
    ],
    tech: [
      '`supportStatusLabel` : `in_progress` → « En cours » (joueur et desk). `supportStatusBadgeClass` chips outline identiques.',
    ],
  },
  {
    version: '1.464',
    date: '2026-11-17',
    title: 'Barre : plus de doublons de création',
    player: [
      'La barre affiche Campagnes, Héros et Donjons — plus de menu Création.',
      'Pour forger un héros, passez par Héros ; pour un nouveau scénario, passez par Campagnes.',
      'Les textes générés par l’IA passent uniquement par le cloud (plus de moteur local).',
    ],
    tech: [
      'Navbar : plus de `nav-creation` / `creationLinks` ; `workshopLinks` = `/characters`, `/dungeons`.',
      '`isNavPathActive` : `/create` → Héros, `/story/create` → Campagnes. Menu contextuel aligné.',
      'Ollama retiré des compose local/prod/e2e ; `LocalLlm`, `OllamaWarmupWorker` et le stream local supprimés. Groq (+ Gemini si clé).',
    ],
  },
  {
    version: '1.463',
    date: '2026-10-11',
    title: 'CI : couverture fiche PDF',
    player: [],
    tech: [
      'Karma branches : specs `format-sheet-feature`, `class-resource-labels`, `downloadPdf` (seuil 90 %).',
    ],
  },
  {
    version: '1.462',
    date: '2026-10-11',
    title: 'Fiche : PDF en un clic et aptitudes lisibles',
    player: [
      'Sur la fiche d’un héros, le bouton PDF est de nouveau entre « Mes héros » et « Modifier ».',
      'Page Aptitudes : les styles de combat, l’ennemi juré et les terrains du rôdeur s’affichent en français, sans codes techniques.',
    ],
    tech: [
      'Sheet : `data-testid="sheet-download-pdf"` → `PdfGeneratorService.generatePdf`.',
      'PDF p2 : `foldFeaturesForSheet` + `textFit` noms ; masque `enemy_count`/`terrain_count`.',
    ],
  },
  {
    version: '1.461',
    date: '2026-10-11',
    title: 'Nouveautés à portée de main, guide recentré',
    player: [
      'Les nouveautés de chaque version sont sur la page d’accueil et dans le menu du compte, à côté des paramètres et du support.',
      'Le guide s’affiche comme les autres pages : au centre, sans barre latérale à part.',
    ],
    tech: [
      'Lien `/patch-notes` dans le menu compte (desktop + mobile) et teaser accueil (`PatchNotesList` `limit=1`).',
      'Guide : plus de rail gauche ; colonne `max-w-3xl` ; sommaire repliable sur les fiches/livrets (`showOutline`).',
    ],
  },
  {
    version: '1.460',
    date: '2026-10-10',
    title: 'Fiche page 2 : maîtrises d’armure lisibles',
    player: [
      'Sur la fiche (page Aptitudes), les maîtrises d’armure tiennent dans la colonne de gauche et n’empiètent plus sur les résistances.',
      'Le site s’affiche un peu plus vite au premier chargement (messages et session se chargent ensuite).',
    ],
    tech: [
      'PDF page 2 : `textFit` sur armures/armes (police 11→7, largeur max 230 px avant `resX`).',
      'Warnings Angular NG8102/NG8107/NG8113 : `??`/`?.` inutiles et `RouterLink` morts (Background/Deity/Feat by-id).',
      'Bundle initial ~800→699 kB : docks messages/session en `@defer (on idle)`. jsPDF : `externalDependencies` canvg+html2canvas (exports JPEG uniquement, plus d’alertes CommonJS). CSS FullCalendar reste global (encapsulation Angular casse le thème). Budget warning 700 kB.',
    ],
  },
  {
    version: '1.459',
    date: '2026-10-10',
    title: 'CI e2e : un seul pull d’image',
    player: [],
    tech: [
      'E2e CI : plus de second `docker pull` `nginx:alpine` (429 ECR anonyme). Un seul prefetch `node:24-alpine`, stubs MailHog/Ollama + `Dockerfile.e2e` (nginx via apk Alpine).',
    ],
  },
  {
    version: '1.458',
    date: '2026-10-09',
    title: 'Annonces, notes de version et confort d’affichage',
    player: [
      'Nouvelle page « Nouveautés » : retrouvez ici tout ce qui change à chaque version.',
      'Bandeau d’annonces en haut du site (maintenance, incident…). Un clic dessus le masque ; le message reste dans vos notifications.',
      'Atlas : la liste des civilisations est plus compacte et laisse toute la place à la carte, sur téléphone la carte passe en premier.',
      'Récap du personnage : l’aperçu de la fiche s’affiche en entier à l’écran, du haut jusqu’en bas, sans avoir à défiler.',
      'Création d’aventure : la carte occupe toute la largeur et n’affiche plus de coin disgracieux en haut à gauche quand on zoome.',
    ],
    tech: [
      'API : table `SiteAnnouncements` (migration 025), `GET /announcements/active` anonyme, CRUD `/admin/announcements` (create / end / delete), sévérités info|warning|outage, durée 1–60 j.',
      'Notifications : les annonces actives sont injectées dans `/me/notifications` (kind `announcement`, clé `announcement-{id}`) ; compteurs serveur inchangés.',
      'Web : `SiteAnnouncementService` (poll 5 min + focus, dismiss localStorage `dragons-announcements-dismissed`), bannière `data-dg-banner` dans `app.html`, onglets admin « Annonces » et « Patch notes ».',
      'Patch notes : source unique `core/data/patch-notes.ts`, page publique `/patch-notes`, lien dans le footer.',
      'Bundle Iconify offline régénéré (`npm run icons:bundle`) pour l’icône `fluent-emoji:loudspeaker` des annonces.',
      'Atlas : liste civilisations en grille compacte sans `lore.fullDescription` (liste + tooltip), recherche limitée au nom et aux tags.',
      '`PdfPagePreview` : input `fitPage` (fit hauteur via sonde CSS `--pdf-fit-height`), output `pageRendered`, re-rendu au resize ; le récap cadre l’aperçu au premier rendu.',
      'Aventure : la carte et le rail d’étapes sortent du padding en full-bleed symétrique (suppression de `w-full` + marges négatives).',
      'CI e2e : images node/nginx préchargées depuis ECR public, MailHog/Ollama remplacés par des stubs `nginx:alpine` (`docker-compose.e2e.yml`), plus aucun pull Docker Hub.',
    ],
  },
  {
    version: '1.450',
    date: '2026-10-08',
    title: 'Support, connexion Google et vies de créatures',
    player: [
      'Connexion et inscription avec Google (choix du pseudo et consentement).',
      'Support repensé : conversation en plein écran, réponses en direct, catégories et bouton « Signaler » sur les générations.',
      'Les vies de créatures se génèrent une par une, en français, et seule celle qui échoue est relancée.',
      'Un message calme s’affiche quand l’IA est très sollicitée, au lieu d’une erreur.',
      'Fenêtre des messages entre amis : bouton de fermeture bien visible.',
      'Emojis toujours chargés, barres de défilement discrètes, Atlas plein écran corrigé sur téléphone.',
    ],
    tech: [
      'Google Sign-In (COOP autorisé pour la popup), pseudo + RGPD à l’inscription.',
      'Desk support : badges, fil live, catégories, comptes désactivables, réponse e-mail via SMTP, IMAP, téléchargement des backups VPS.',
      'IA : Ollama prioritaire (génération longue), bascule Groq si pas de premier token ; ids de modèles Gemini/Groq retirés remplacés (Groq qwen3.8) ; stats admin.',
      'Ops : alertes e-mail coupées au profit du journal admin, snapshot 3 h réellement exécuté, autoheal ignore les 301 HTTP→HTTPS, Ollama ne fait plus tomber la prod.',
    ],
  },
  {
    version: '1.424',
    date: '2026-10-07',
    title: 'Stabilité du site et premier guichet support',
    player: [
      'Ouverture du support : vous pouvez nous écrire directement depuis le site.',
      'Recherche dans tout le Codex.',
      'Réponse aux invitations de séance directement depuis l’e-mail.',
      'Le numéro de version apparaît en bas de page.',
      'Le site reste disponible même quand l’IA est très chargée.',
    ],
    tech: [
      'Desk tickets + tables ops + packs diagnostic Cursor.',
      'RSVP par mail, backup SQLite zip quotidien, version footer = nombre de commits.',
      'Autoheal des conteneurs, watchdog externe, DNS/logs/cron, renouvellement Let’s Encrypt (HTTP-01).',
      'Perf : requêtes EF groupées, fin des 504 sur le catalogue ; health-check API depuis Docker.',
    ],
  },
  {
    version: '1.410',
    date: '2026-10-03',
    title: 'Fiches PDF et confort sur téléphone',
    player: [
      'Fiche PDF : page armes corrigée, récap plus large, nouvelle fiche « Compacte ».',
      'Choix du lieu depuis l’Atlas.',
      'Smileys disponibles hors ligne, interface plus compacte sur téléphone.',
      'L’étape équipement se récupère toute seule si elle était vide.',
    ],
    tech: [
      'Iconify offline, préférence PDF mobile de la forge, picker Atlas + Lieu.',
      'Fix `prevPhase` de classe et récupération de l’étape équipement vide.',
    ],
  },
  {
    version: '1.406',
    date: '2026-10-02',
    title: 'Forge rapide et grand lot de finitions',
    player: [
      'Création rapide de personnage : niveau et mode d’abord, puis directement le récap.',
      'Les prétirés de campagne ne se mélangent plus avec « Mes héros ».',
      'Accueil : la prochaine action à faire est mise en avant.',
      'Table de jeu : macros, minuteur de scène et message épinglé dans le chat.',
      'Nombreuses finitions sur Personnages, Campagnes, Donjons, Guide et Codex.',
    ],
    tech: [
      'Quotas magie, fiche par id, hub Codex, gestion des conflits de table.',
      'Découpage cartes/quotas (archi P0) et clusters de vérification P1/P2.',
      'CI Deploy accélérée, lint Angular débloqué.',
    ],
  },
  {
    version: '1.398',
    date: '2026-09-30',
    title: 'Outils du MJ à la table',
    player: [
      'Ordre de tour réorganisable librement.',
      'Tiroir secret du MJ pendant la partie.',
      'Fiche PDF plus soignée et table de jeu plus agréable.',
    ],
    tech: ['Gate de couverture CI restaurée, quick wins MJ sur `/play`, retours e2e.'],
  },
  {
    version: '1.395',
    date: '2026-09-29',
    title: 'Expérience, agenda et portraits',
    player: [
      'Passage de niveau directement depuis la table.',
      'Partage des présences (RSVP) dans la discussion entre amis.',
      'Choix du portrait de pion et impression de fiche améliorés.',
      'Agenda personnel, même sans campagne.',
    ],
    tech: [
      'Activité `combat_ended`, pack de préparation de soirée, budgets de timeout Ollama.',
    ],
  },
  {
    version: '1.390',
    date: '2026-09-27',
    title: 'Agenda, présences et partage de donjons',
    player: [
      'Agenda global et calendrier de table, export vers votre agenda.',
      'Réponses de présence (RSVP), rappels et séances récurrentes.',
      'Mode spectateur à la table et galerie.',
      'Partage public des donjons par lien.',
      'Annuler ou laisser tourner une génération IA en arrière-plan.',
      'Carte d’Eana plus nette au zoom.',
    ],
    tech: [
      'FullCalendar (thème sombre, grille 12 h–22 h), ICS, RRULE.',
      'Clés IA personnelles (BYOK), batch d’histoires de créatures durci, archivage des campagnes.',
    ],
  },
];

export const LATEST_PATCH_NOTE: PatchNote | undefined = PATCH_NOTES[0];
