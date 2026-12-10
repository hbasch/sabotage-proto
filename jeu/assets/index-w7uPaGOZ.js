const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./texte-BFx9ncbX.js","./feuilles-7lsEJKKM.js","./texte-CWYpMB5d.css","./chargement-LqOcRFg4.js","./three.core-D2dCm_rW.js","./chargement-BG2Zu39I.css","./partie3d-CqSK9Apr.js","./partie3d-CXzjRhUr.css"])))=>i.map(i=>d[i]);
var G=Object.defineProperty;var f=(n,e,_)=>e in n?G(n,e,{enumerable:!0,configurable:!0,writable:!0,value:_}):n[e]=_;var p=(n,e,_)=>f(n,typeof e!="symbol"?e+"":e,_);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))a(r);new MutationObserver(r=>{for(const t of r)if(t.type==="childList")for(const o of t.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&a(o)}).observe(document,{childList:!0,subtree:!0});function _(r){const t={};return r.integrity&&(t.integrity=r.integrity),r.referrerPolicy&&(t.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?t.credentials="include":r.crossOrigin==="anonymous"?t.credentials="omit":t.credentials="same-origin",t}function a(r){if(r.ep)return;r.ep=!0;const t=_(r);fetch(r.href,t)}})();const v="modulepreload",g=function(n,e){return new URL(n,e).href},h={},H=function(e,_,a){let r=Promise.resolve();if(_&&_.length>0){let o=function(m){return Promise.all(m.map(d=>Promise.resolve(d).then(E=>({status:"fulfilled",value:E}),E=>({status:"rejected",reason:E}))))};const s=document.getElementsByTagName("link"),i=document.querySelector("meta[property=csp-nonce]"),u=(i==null?void 0:i.nonce)||(i==null?void 0:i.getAttribute("nonce"));r=o(_.map(m=>{if(m=g(m,a),m in h)return;h[m]=!0;const d=m.endsWith(".css"),E=d?'[rel="stylesheet"]':"";if(!!a)for(let M=s.length-1;M>=0;M--){const R=s[M];if(R.href===m&&(!d||R.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${m}"]${E}`))return;const S=document.createElement("link");if(S.rel=d?"stylesheet":v,d||(S.as="script"),S.crossOrigin="",S.href=m,u&&S.setAttribute("nonce",u),document.head.appendChild(S),d)return new Promise((M,R)=>{S.addEventListener("load",M),S.addEventListener("error",()=>R(new Error(`Unable to preload CSS for ${m}`)))})}))}function t(o){const s=new Event("vite:preloadError",{cancelable:!0});if(s.payload=o,window.dispatchEvent(s),!s.defaultPrevented)throw o}return r.then(o=>{for(const s of o||[])s.status==="rejected"&&t(s.reason);return e().catch(t)})};function l(n){const e=[];let _="",a=[],r=!1;const t=n.replace(/^﻿/,"");for(let i=0;i<t.length;i++){const u=t[i];r?u==='"'&&t[i+1]==='"'?(_+='"',i++):u==='"'?r=!1:_+=u:u==='"'?r=!0:u===","?(a.push(_),_=""):u===`
`||u==="\r"?(u==="\r"&&t[i+1]===`
`&&i++,a.push(_),_="",(a.length>1||a[0]!=="")&&e.push(a),a=[]):_+=u}(_!==""||a.length)&&(a.push(_),e.push(a));const[o,...s]=e;return s.map(i=>Object.fromEntries(o.map((u,m)=>[u,i[m]??""])))}const c=(n,e)=>{const _={...n};for(const a of e)_[a]=Number(n[a]||0);return _};function O(n){return{etapes:l(n.etapes).map(e=>c(e,["Ordre","DureeIndicative"])).sort((e,_)=>e.Ordre-_.Ordre),dialogues:l(n.dialogues),rumeurs:l(n.rumeurs).map(e=>c(e,["Poids"])),memoire:l(n.memoire),flags:l(n.flags).map(e=>c(e,["Defaut"])),lieux:l(n.lieux).map(e=>c(e,["X","Y","Z"])),personnages:l(n.personnages).map(e=>c(e,["Temoin","ConeAngle","ConePortee"])),presences:l(n.presences),portes:l(n.portes),decor:l(n.decor).map(e=>c(e,["X","Y","Z","Lacet","Echelle","Largeur","Hauteur"])),archives:l(n.archives).map(e=>c(e,["Usure","Ratio"])),jours:l(n.jours),devantures:l(n.devantures),immeubles:l(n.immeubles).map(e=>c(e,["X","Y","Z","Lacet"])),props:l(n.props),immeublesModeles:l(n.immeublesModeles).map(e=>c(e,["Largeur","Profondeur","Hauteur","Triangles"])),textes:Object.fromEntries(l(n.textes).map(e=>[e.Name,e.Texte]))}}const N=`Name,Jour,Phase,Ordre,Type,Lieu,Cible,Objectif,Condition,Effet,DureeIndicative
J39_000,1939,reveil,1,fondu,chambre,,Été 1939,,,5
J39_010,1939,reveil,2,lire,chambre_radio,RADIO_39,Allumer le poste de radio,,,10
J39_020,1939,reveil,3,lire,chambre_journal,JOURNAL_39,Lire le journal intime,,,15
J39_030,1939,trajet,4,parler,cour,GARD_39,Descendre et saluer la gardienne,,,15
J39_040,1939,trajet,5,aller,bougnat,,"Aller au Bougnat, au bout de la place",,,15
J39_050,1939,journee,6,parler,bougnat_comptoir,MARCEL_39,Retrouver l’oncle Marcel au comptoir,,,15
J39_060,1939,journee,7,servir,bougnat_comptoir,BLUM_39,Servir Monsieur Blum au comptoir,,,10
J39_070,1939,journee,8,servir,bougnat_table1,MINOT_39,Servir les Minot à leur table,,,10
J39_080,1939,journee,9,balayer,bougnat_table2,ECOUTE_39,Balayer près de la table du fond et écouter,,,15
J39_090,1939,journee,10,parler,bougnat_entree,EMILE_39,Émile passe la porte,,,10
J39_100,1939,journee,11,photo,photo,PHOTO_39,Rejoindre tout le monde devant le Bougnat pour la photo,,,10
J41_000,1941,reveil,12,fondu,chambre,,21 août 1941,,,5
J41_010,1941,reveil,13,lire,chambre_radio,RADIO_41,Allumer le poste de radio,,,15
J41_020,1941,reveil,14,lire,chambre_journal,JOURNAL_41,Lire le journal intime,,,20
J41_030,1941,trajet,15,parler,cour,GARD_41,Saluer la gardienne,,,10
J41_040,1941,trajet,16,aller,bougnat,,Aller au Bougnat,,,25
J41_050,1941,journee,17,servir,bougnat_table1,ECOUTE_41_A,Servir la table près de la vitre,,,30
J41_060,1941,journee,18,balayer,bougnat_table2,ECOUTE_41_B,Balayer près de la table du fond,,,30
J41_070,1941,journee,19,servir,bougnat_table3,ECOUTE_41_C,Des soldats entrent. Servir la table voisine,,,40
J41_080,1941,journee,20,parler,bougnat_comptoir,MARCEL_41,Marcel appelle Suzanne au comptoir,,,30
J41_090,1941,journee,21,aller,minot,,"Livrer le panier chez Madame Minot, au nord de la place",,,30
J41_100,1941,journee,22,parler,minot,MINOT_41,Entrer chez Madame Minot,,,60
J41_110,1941,journee,23,aller,librairie,,Passer à la librairie d’Eduardo,,,20
J41_120,1941,journee,24,parler,librairie,EMILE_41,Rejoindre Émile dans l’arrière-boutique,,,60
J41_130,1941,retour,25,aller,cour,,"Rentrer par la place jusqu’à la cour, l’arme dans le panier",arme_acceptee=1,,30
J41_140,1941,retour,26,cacher,anfractuosite,CACHER_41,Glisser l’arme dans le trou du mur,arme_acceptee=1,,30
J41_145,1941,retour,27,aller,cour,,Rentrer avant le couvre-feu,arme_acceptee=0,,20
J41_150,1941,retour,28,parler,cour,GARD_41_SOIR,Bonsoir à la gardienne,,,10
J41_155,1941,retour,29,voixoff,cour,VO_41,,,,10
J41_160,1941,retour,30,aller,chambre,,Monter à la chambre,,,10
J41B_000,1941b,journee,31,fondu,bougnat_comptoir,,22 août 1941,,,5
J41B_010,1941b,journee,32,lire,bougnat_comptoir,JOURNAL_COMPTOIR_41,Regarder le journal posé sur le comptoir,,,30
J41B_020,1941b,journee,33,voixoff,bougnat_comptoir,VO_41B,,emile_arrete=1,,10
J42_000,1942,reveil,34,fondu,chambre,,8 juin 1942,,,5
J42_010,1942,reveil,35,lire,chambre_radio,RADIO_42,Allumer le poste de radio,,,20
J42_020,1942,reveil,36,lire,chambre_journal,JOURNAL_42,Lire le journal intime,,,25
J42_030,1942,trajet,37,parler,cour,GARD_42,Saluer la gardienne,,,25
J42_040,1942,trajet,38,recuperer,anfractuosite,RECUP_42,"Laisser passer la patrouille, puis prendre l’enveloppe dans le mur",planque_grillee=0,,40
J42_050,1942,trajet,39,aller,bougnat,,Aller au Bougnat,,,20
J42_060,1942,journee,40,parler,bougnat,EDUARDO_42,Eduardo attend près de la porte,planque_grillee=1,,25
J42_070,1942,journee,41,servir,bougnat_table1,MINOT_42,Servir Madame Minot,,,40
J42_080,1942,journee,42,balayer,bougnat_table2,ECOUTE_42,Balayer près de la table du fond,,,40
J42_090,1942,journee,43,parler,bougnat,EMILE_42,Émile passe en coup de vent,emile_arrete=0,,20
J42_100,1942,journee,44,parler,bougnat_comptoir,MARCEL_42,Monsieur Blum entre. Marcel prend Suzanne à part,,,30
J42_110,1942,journee,45,servir,bougnat_table3,BLUM_42,Aller à la table de Monsieur Blum,,,45
J42_115,1942,journee,46,voixoff,bougnat,VO_42,,,,10
J42_120,1942,retour,47,aller,cour,,Rentrer à la cour,blum_servi=1,,20
J42_130,1942,retour,48,aller,barrage,,"Porter l’enveloppe chez les Blum, par la ruelle derrière le barrage",blum_servi=0,,30
J42_140,1942,retour,49,controle,barrage,CONTROLE_42,Se présenter au contrôle,blum_servi=0,,45
J42_150,1942,retour,50,parler,blum,BLUM_42_SOIR,Frapper chez les Blum,blum_servi=0,,30
J42_160,1942,retour,51,aller,cour,,Rentrer avant le couvre-feu,blum_servi=0,,20
J42_170,1942,retour,52,parler,cour,GARD_42_SOIR,Bonsoir à la gardienne,,,20
J42_180,1942,retour,53,aller,chambre,,Monter à la chambre,,,10
FIN_010,fin,fin,54,photo,chambre,PHOTO_FIN,Regarder la photo posée sur la table,,,30
`,T=`Name,Scene,Noeud,Type,Locuteur,Texte,Suivant,Condition,Effet,Archive
RADIO_39_01,RADIO_39,a,archive,radio,"Une chanson à la mode grésille dans le poste. Par la lucarne, la lumière de l’été.",,,,ARC_TSF_1939
JOURNAL_39_01,JOURNAL_39,a,archive,journal,« Paris. Je n’en reviens pas. Une chambre sous les toits pour moi seule. L’oncle Marcel m’attend au Bougnat ce matin. Maman dit de bien écouter et de ne pas répondre. »,,,,ARC_CARNET
GARD_39_01,GARD_39,a,replique,gardienne,"C’est vous, la petite Auvergnate du sixième ? La nièce du bougnat ?",,,,
GARD_39_02,GARD_39,a,replique,suzanne,Oui madame. Suzanne.,,,,
GARD_39_03,GARD_39,a,replique,gardienne,"Eh bien Suzanne, ici on dit bonjour le matin et bonsoir le soir. Le reste, je le sais toujours avant les autres.",,,,
MARCEL_39_01,MARCEL_39,a,replique,marcel,"Ah, la voilà ! Regarde : le comptoir, la caisse, l’ardoise. Tout ce qui est écrit, on l’a. Tu sers, tu balaies, tu souris.",,,,
MARCEL_39_02,MARCEL_39,a,replique,marcel,Et tu apprends les noms. Un client qu’on appelle par son nom revient.,,,,
BLUM_39_01,BLUM_39,a,replique,blum,"Un petit noir, mademoiselle. Et dites à votre oncle que son café est toujours aussi mauvais, c’est pour ça que je reviens.",,,,
BLUM_39_02,BLUM_39,a,replique,marcel,"Monsieur Blum. Tailleur, rue d’à côté. Il plaisante, il paie, c’est un bon client.",,,,
MINOT_39_01,MINOT_39,a,replique,mme_minot,Deux limonades. Mon mari dit que c’est une boisson d’enfant.,,,,
MINOT_39_02,MINOT_39,a,replique,m_minot,Je dis surtout qu’il fait trop chaud pour autre chose.,,,,
ECOUTE_39_01,ECOUTE_39,a,ecoute,habitue_1,"Ils disent que si la Pologne tombe, on y va.",,,,
ECOUTE_39_02,ECOUTE_39,a,ecoute,habitue_2,On disait pareil l’an dernier. Personne ne veut remettre ça.,,,,
ECOUTE_39_03,ECOUTE_39,a,ecoute,eduardo,Moi j’ai vu l’Espagne. Ne dites pas « personne ».,,,,
ECOUTE_39_04,ECOUTE_39,a,ecoute,habitue_1,"Allez, Eduardo, parle-nous plutôt de tes livres.",,,,
EMILE_39_01,EMILE_39,a,replique,emile,"Alors, la Parisienne ! On t’a déjà mis un tablier ?",,,,
EMILE_39_02,EMILE_39,a,replique,suzanne,Tu restes ?,,,,
EMILE_39_03,EMILE_39,a,replique,emile,"Je passe t’embrasser, c’est tout. Je repasserai.",,,,
PHOTO_39_01,PHOTO_39,a,archive,photo,"Un photographe ambulant aligne tout le monde devant le Bougnat : Marcel, Émile qui rit, Monsieur Blum, les Minot bras dessus bras dessous, Eduardo, la gardienne. Ne bougez plus.",,,,ARC_PHOTO_1939
RADIO_41_01,RADIO_41,a,archive,radio,"Radio-Paris : communiqués, musique légère. Rien sur ce qui se passe dans la rue.",,,,ARC_RADIO_PARIS_1941
JOURNAL_41_01,JOURNAL_41,a,archive,journal,"« Jeudi 21 août. Café le matin. Livraison chez Madame Minot l’après-midi, son mari est toujours prisonnier. Émile ne passe plus. L’oncle dit que c’est mieux comme ça. »",,,,ARC_CARNET
GARD_41_01,GARD_41,a,replique,gardienne,Bonjour Suzanne.,,,,
GARD_41_02,GARD_41,a,replique,suzanne,Bonjour madame.,,,,
ECOUTE_41_A_01,ECOUTE_41_A,a,ecoute,habitue_1,"Il paraît qu’il y a eu quelque chose ce matin, du côté de Barbès.",,,,
ECOUTE_41_A_02,ECOUTE_41_A,a,ecoute,habitue_2,Quelque chose ?,,,,
ECOUTE_41_A_03,ECOUTE_41_A,a,ecoute,habitue_1,Le métro a été arrêté. C’est tout ce que je sais.,,,,
ECOUTE_41_B_01,ECOUTE_41_B,a,ecoute,cliente,"On a tiré sur un Allemand. Sur le quai, à Barbès.",,,,
ECOUTE_41_B_02,ECOUTE_41_B,a,ecoute,habitue_2,Qui t’a dit ça ?,,,,
ECOUTE_41_B_03,ECOUTE_41_B,a,ecoute,cliente,Ma belle-sœur prend la ligne. Ils ont fermé la station.,,,,
ECOUTE_41_C_01,ECOUTE_41_C,a,ecoute,habitue_1,Un officier de marine. Il est mort.,,,,
ECOUTE_41_C_02,ECOUTE_41_C,a,ecoute,cliente,Moins fort.,,,,
ECOUTE_41_C_03,ECOUTE_41_C,a,ecoute,habitue_2,Ils vont nous le faire payer. Ils prendront des gens.,,,,
MARCEL_41_01,MARCEL_41,a,replique,marcel,Tu as entendu comme moi. Ça va contrôler partout ce soir.,,,,
MARCEL_41_02,MARCEL_41,a,replique,marcel,"Si ton frère passe, tu ne te mêles de rien. Tu m’entends ? De rien.",,,,
MINOT_41_01,MINOT_41,a,replique,mme_minot,Posez ça là. Vous êtes gentille de monter les trois étages.,,,,
MINOT_41_02,MINOT_41,a,choix,suzanne,Vous avez pu trouver du charbon pour l’hiver ?,b,,minot_confiance+1,
MINOT_41_03,MINOT_41,a,choix,suzanne,Vous avez des nouvelles de Monsieur Minot ?,c,,minot_confiance+1,
MINOT_41_04,MINOT_41,a,choix,suzanne,"Il y a des gens qui s’organisent, madame. Vous pourriez aider.",refus,,,
MINOT_41_05,MINOT_41,b,replique,mme_minot,"Du charbon... On fait la queue pour des tickets, puis la queue pour apprendre qu’il n’y en a plus.",,,,
MINOT_41_06,MINOT_41,b,choix,suzanne,Vous avez des nouvelles de Monsieur Minot ?,c,,minot_confiance+1,
MINOT_41_07,MINOT_41,b,choix,suzanne,"Il y a des gens qui s’organisent, madame. Vous pourriez aider.",refus,,,
MINOT_41_08,MINOT_41,b,choix,suzanne,Je vous laisse. À la semaine prochaine.,,,,
MINOT_41_09,MINOT_41,c,replique,mme_minot,"Une carte en juin. Vingt-cinq lignes. Il dit qu’il va bien, donc il ne va pas bien.",,,,
MINOT_41_10,MINOT_41,c,choix,suzanne,Vous lui envoyez des colis ?,e,,minot_confiance+1,
MINOT_41_11,MINOT_41,c,choix,suzanne,"Il y a des gens qui s’organisent, madame. Vous pourriez aider.",ose,minot_confiance>=2,,
MINOT_41_12,MINOT_41,c,choix,suzanne,"Il y a des gens qui s’organisent, madame. Vous pourriez aider.",refus,minot_confiance<=1,,
MINOT_41_13,MINOT_41,c,choix,suzanne,Je vous laisse. À la semaine prochaine.,,,,
MINOT_41_14,MINOT_41,e,replique,mme_minot,"Quand je peux. Votre oncle me garde du sucre. Il ne le dit pas, mais je le sais.",,,,
MINOT_41_15,MINOT_41,e,choix,suzanne,"Si un jour il fallait rendre un service, à quelqu’un d’autre...",ose,,,
MINOT_41_16,MINOT_41,e,choix,suzanne,Je vous laisse. À la semaine prochaine.,,,,
MINOT_41_17,MINOT_41,ose,replique,mme_minot,"Je n’ai rien entendu. Mais si un jour vous avez besoin qu’on regarde par la fenêtre à votre place, vous savez où j’habite.",,,minot_contact=1,
MINOT_41_18,MINOT_41,refus,replique,mme_minot,"Je ne sais pas de quoi vous parlez, et vous non plus. Je vous raccompagne.",,,minot_fermee=1,
EMILE_41_01,EMILE_41,a,replique,eduardo,Il est derrière. Fais vite.,,,,
EMILE_41_02,EMILE_41,a,replique,emile,"Tu as su, pour Barbès ? Ça y est. Quelqu’un l’a fait.",,,,
EMILE_41_03,EMILE_41,a,choix,suzanne,Tu as maigri. Tu dors où ?,b,,,
EMILE_41_04,EMILE_41,a,choix,suzanne,L’oncle ne veut pas que je te voie.,c,,,
EMILE_41_05,EMILE_41,b,replique,emile,"Ici, là. Eduardo me garde quand il peut. Ne t’occupe pas de ça.",,,,
EMILE_41_06,EMILE_41,b,replique,emile,"Écoute. J’ai ça. Je ne peux pas le garder sur moi ce soir, ils fouillent tout le monde.",d,,,
EMILE_41_07,EMILE_41,c,replique,emile,L’oncle veut vendre son café en paix. Je ne lui en veux pas.,,,,
EMILE_41_08,EMILE_41,c,replique,emile,"Écoute. J’ai ça. Je ne peux pas le garder sur moi ce soir, ils fouillent tout le monde.",d,,,
EMILE_41_09,EMILE_41,d,replique,emile,"Il y a un trou dans le mur, à la sortie de ta cour, derrière la pierre descellée. Tu le mets là avant le couvre-feu. Personne ne fouille le panier d’une serveuse.",,,,
EMILE_41_10,EMILE_41,d,choix,suzanne,Donne. [Prendre l’arme],oui,,arme_acceptee=1|arme_en_main=1,
EMILE_41_11,EMILE_41,d,choix,suzanne,Non. Pas moi. Pas ce soir.,non,,emile_arrete=1|marcel_muet=1,
EMILE_41_12,EMILE_41,oui,replique,emile,Attends que la cour soit vide. Et ne cours pas.,,,,
EMILE_41_13,EMILE_41,non,replique,emile,D’accord. Alors je la garde.,,,,
EMILE_41_14,EMILE_41,non,replique,emile,Dis à l’oncle qu’il peut être tranquille.,,,,
VO_41_01,VO_41,a,voixoff,suzanne_agee,« Je n’ai jamais su si la voisine m’avait vue. Je sais seulement que personne n’est venu. »,,arme_acceptee=1,,
VO_41_02,VO_41,a,voixoff,suzanne_agee,"« J’ai obéi à mon oncle. J’ai revu Émile une seule fois, bien plus tard. »",,arme_acceptee=0,,
CACHER_41_01,CACHER_41,a,replique,note,"La cour est presque vide. Au deuxième, une voisine secoue un chiffon à sa fenêtre.",,mode=texte,,
CACHER_41_02,CACHER_41,a,choix,suzanne,Attendre qu’elle referme sa fenêtre.,ok,mode=texte,,
CACHER_41_03,CACHER_41,a,choix,suzanne,Y aller tout de suite.,vue,mode=texte,,
CACHER_41_06,CACHER_41,a,replique,note,Suzanne glisse le paquet derrière la pierre. Personne n’a rien vu.,,mode=3d&vu_maintenant=0,arme_en_main=0,
CACHER_41_07,CACHER_41,a,replique,note,"Suzanne glisse le paquet derrière la pierre. Quand elle relève la tête, on la regarde.",,mode=3d&vu_maintenant=1,arme_en_main=0|vue_planque=1|planque_grillee=1,
CACHER_41_04,CACHER_41,ok,replique,note,La fenêtre se ferme. Suzanne glisse le paquet derrière la pierre.,,,arme_en_main=0,
CACHER_41_05,CACHER_41,vue,replique,note,"Suzanne glisse le paquet derrière la pierre. Quand elle relève la tête, la voisine la regarde.",,,arme_en_main=0|vue_planque=1|planque_grillee=1,
GARD_41_SOIR_01,GARD_41_SOIR,a,replique,gardienne,"Vous rentrez tard, Suzanne. Avec ce qui s’est passé, moi je ne traînerais pas.",,arme_acceptee=1,,
GARD_41_SOIR_02,GARD_41_SOIR,a,replique,gardienne,Bonsoir Suzanne. Fermez bien vos volets.,,arme_acceptee=0,,
GARD_41_SOIR_04,GARD_41_SOIR,a,rumeurs,gardienne,,,,,
GARD_41_SOIR_03,GARD_41_SOIR,a,replique,suzanne,Bonsoir madame.,,,,
JOURNAL_COMPTOIR_41_01,JOURNAL_COMPTOIR_41,a,archive,journal,"À la une : un militaire allemand tué au métro Barbès. En dessous, un avis de l’autorité allemande : tout Français arrêté sera désormais considéré comme otage.",,,,ARC_JOURNAL_COMPTOIR_1941
JOURNAL_COMPTOIR_41_02,JOURNAL_COMPTOIR_41,a,replique,marcel,Tu vois. Voilà ce que ça rapporte.,,,,
VO_41B_01,VO_41B,a,voixoff,suzanne_agee,"« Ils ont arrêté Émile quelques jours plus tard, à un contrôle. L’oncle n’a rien dit. Il était soulagé, je crois. »",,,,
RADIO_42_01,RADIO_42,a,archive,radio,"Radio-Paris rappelle l’ordonnance : depuis hier, les Juifs de plus de six ans doivent porter l’étoile jaune en public.",,,,ARC_RADIO_PARIS_1942
JOURNAL_42_01,JOURNAL_42,a,archive,journal,"« Lundi 8 juin. Une enveloppe pour la famille Blum m’attend dans le mur de la cour. La prendre ce matin, la leur donner aujourd’hui. »",,planque_grillee=0,,ARC_CARNET
JOURNAL_42_02,JOURNAL_42,a,archive,journal,"« Lundi 8 juin. Le mur de la cour, c’est fini. Eduardo doit passer au café avec une enveloppe pour la famille Blum. La leur donner aujourd’hui. »",,planque_grillee=1,,ARC_CARNET
JOURNAL_42_03,JOURNAL_42,a,archive,journal,"« Un an sans Émile. L’oncle et moi, on se dit le nécessaire. »",,emile_arrete=1,,ARC_CARNET
GARD_42_01,GARD_42,a,replique,gardienne,Vous avez vu ? Ils en portent tous une ce matin. Même les petits. Je ne savais pas qu’il y en avait autant dans le quartier.,,,,
GARD_42_02,GARD_42,a,rumeurs,gardienne,,,,,
GARD_42_03,GARD_42,a,replique,gardienne,"On me pose des questions sur vous, vous savez. Je réponds que je ne sais rien. C’est vrai, d’ailleurs ?",,rumeurs>=2,,
GARD_42_04,GARD_42,a,replique,suzanne,"Bonne journée, madame.",,,,
RECUP_42_01,RECUP_42,a,replique,note,Deux soldats remontent la place. Suzanne attend qu’ils aient passé l’entrée de la cour.,,mode=texte,,
RECUP_42_02,RECUP_42,a,replique,note,L’enveloppe est derrière la pierre. Elle la glisse sous le linge du panier.,,vu_maintenant=0,papiers_en_main=1,
RECUP_42_03,RECUP_42,a,replique,note,"L’enveloppe est derrière la pierre. Elle la glisse sous le linge du panier. Derrière elle, quelqu’un s’est arrêté de marcher.",,vu_maintenant=1,papiers_en_main=1|vue_recup=1,
EDUARDO_42_01,EDUARDO_42,a,replique,eduardo,"Un livre que vous aviez commandé, mademoiselle. Ne l’ouvrez pas ici.",,,papiers_en_main=1,
EDUARDO_42_02,EDUARDO_42,a,replique,eduardo,"Le mur, c’est fini. Quelqu’un a parlé de la cour.",,,,
MINOT_42_01,MINOT_42,a,replique,mme_minot,Toujours rien. Un an sans une carte. On finit par ne plus guetter le facteur.,,,,
MINOT_42_02,MINOT_42,a,replique,mme_minot,Ce soir ils barrent la ruelle derrière chez vous. Je les ai vus décharger les sacs. Passez tôt.,,minot_contact=1,,
MINOT_42_03,MINOT_42,a,replique,mme_minot,"Un café. Et rien d’autre, merci.",,minot_fermee=1,,
ECOUTE_42_01,ECOUTE_42,a,ecoute,habitue_2,"Tu les as vus, avec leur étoile ? Le tailleur aussi.",,,,
ECOUTE_42_02,ECOUTE_42,a,ecoute,cliente,"Il n’a rien fait de mal, le tailleur.",,,,
ECOUTE_42_03,ECOUTE_42,a,ecoute,habitue_2,"Je dis pas ça. Je dis que ça attire l’œil, voilà.",,,,
ECOUTE_42_04,ECOUTE_42,a,rumeurs,cliente,,,,,
EMILE_42_01,EMILE_42,a,replique,emile,"Je ne reste pas. Je voulais voir ta tête, c’est tout.",,,,
EMILE_42_02,EMILE_42,a,replique,emile,Fais attention à toi aujourd’hui.,,,,
MARCEL_42_01,MARCEL_42,a,replique,note,"Monsieur Blum s’assoit à sa table. Il porte l’étoile. Un habitué se lève : « Depuis quand on sert ça, ici ? »",,,,
MARCEL_42_02,MARCEL_42,a,replique,marcel,Je ne veux pas d’histoires. Dis-lui qu’on ne le sert plus.,,,,
MARCEL_42_03,MARCEL_42,a,replique,marcel,C’est tout ce que je te demande.,,marcel_muet=1,,
BLUM_42_01,BLUM_42,a,replique,blum,"Bonjour Suzanne. Un petit noir, comme d’habitude. S’il est toujours aussi mauvais.",,,,
BLUM_42_02,BLUM_42,a,choix,suzanne,"[Poser le café devant lui, l’enveloppe sous la soucoupe]",servi,,blum_servi=1|papiers_en_main=0|papiers_livres=1|marcel_muet=1,
BLUM_42_03,BLUM_42,a,choix,suzanne,Monsieur Blum... on ne peut plus vous servir.,refus,,,
BLUM_42_04,BLUM_42,servi,replique,blum,"Merci, mademoiselle.",,,,
BLUM_42_05,BLUM_42,servi,replique,note,"L’habitué sort en claquant la porte. Derrière le comptoir, Marcel essuie le même verre.",,,,
BLUM_42_06,BLUM_42,refus,replique,note,"Monsieur Blum la regarde. Il pose une pièce sur la table, remet son chapeau et sort. Le café reprend son bruit.",,,,
VO_42_01,VO_42,a,voixoff,suzanne_agee,"« Marcel ne m’a pas adressé la parole pendant une semaine. Le client, lui, n’est jamais revenu. »",,blum_servi=1,,
VO_42_02,VO_42,a,voixoff,suzanne_agee,« Je lui ai porté ses papiers le soir même. Il m’a remerciée. Je n’ai jamais su s’il m’avait pardonné. »,,blum_servi=0,,
CONTROLE_42_01,CONTROLE_42,a,replique,soldat,Papiers.,,,,
CONTROLE_42_02,CONTROLE_42,a,replique,note,Il lit la carte. Il regarde le panier.,,,,
CONTROLE_42_03,CONTROLE_42,a,replique,soldat,"Vous habitez où ? Vous allez où, à cette heure ?",,rumeurs>=1,,
CONTROLE_42_04,CONTROLE_42,a,replique,suzanne,"Une livraison pour le café. Le Bougnat, sur la place.",,rumeurs>=1,,
CONTROLE_42_05,CONTROLE_42,a,replique,note,"Il appelle un second soldat. Ils parlent entre eux. Le premier soulève le linge du panier, le laisse retomber.",,rumeurs>=2,,
CONTROLE_42_06,CONTROLE_42,a,replique,soldat,Le panier. Ouvrez.,,rumeurs>=3,,
CONTROLE_42_07,CONTROLE_42,a,replique,note,"Il déplace les bouteilles une à une. Il s’arrête sur le linge du fond, puis un camion klaxonne derrière lui.",,rumeurs>=3,,
CONTROLE_42_08,CONTROLE_42,a,replique,soldat,Passez.,,,,
BLUM_42_SOIR_01,BLUM_42_SOIR,a,replique,blum,Vous n’auriez pas dû venir jusqu’ici.,,,,
BLUM_42_SOIR_02,BLUM_42_SOIR,a,replique,note,Suzanne tend l’enveloppe. Il la prend sans l’ouvrir.,,,papiers_en_main=0|papiers_livres=1,
BLUM_42_SOIR_03,BLUM_42_SOIR,a,replique,blum,"Merci, mademoiselle. Rentrez vite.",,,,
GARD_42_SOIR_01,GARD_42_SOIR,a,replique,gardienne,"Alors comme ça on sert qui on veut, au Bougnat ? Tout le quartier ne parle que de ça.",,blum_servi=1,,
GARD_42_SOIR_02,GARD_42_SOIR,a,replique,gardienne,Vous rentrez juste. Encore un peu et c’était le couvre-feu.,,blum_servi=0,,
GARD_42_SOIR_03,GARD_42_SOIR,a,replique,suzanne,Bonsoir madame.,,,,
PHOTO_FIN_01,PHOTO_FIN,a,archive,photo,"La photo de 1942, posée sur celle de 1939. Même trottoir, même vitrine.",,,,ARC_PHOTO_1942
PHOTO_FIN_02,PHOTO_FIN,a,archive,photo,Monsieur Minot n’y est plus. Monsieur Blum n’y est plus.,,,,ARC_PHOTO_1942
PHOTO_FIN_03,PHOTO_FIN,a,archive,photo,Émile n’y est plus.,,emile_arrete=1,,ARC_PHOTO_1942
PHOTO_FIN_04,PHOTO_FIN,a,archive,photo,"Émile se tient au bord du cadre, à moitié tourné.",,emile_arrete=0,,ARC_PHOTO_1942
PHOTO_FIN_05,PHOTO_FIN,a,voixoff,suzanne_agee,"« On me demande souvent quand j’ai choisi. Je n’ai pas choisi un jour. J’ai servi des cafés, j’ai écouté, et à un moment c’était fait. »",,,,
`,I=`Name,Declencheur,Jour,TexteTable,TexteGardienne,Poids
rumeur_questions,minot_fermee=1,1942,Il paraît que la petite du Bougnat pose des questions aux gens chez qui elle livre.,"On raconte que vous posez des questions, Suzanne. Aux clients. Moi je répète ce qu’on me dit.",1
rumeur_cour,vue_planque=1,1942,"Y a une fille du quartier qui traîne au mur de la cour, le soir. Je dis ça, je dis rien.","On m’a dit qu’on vous avait vue au mur de la cour, un soir, l’été dernier. Je n’ai rien répondu.",1
rumeur_incident,blum_servi=1,1942,"Au Bougnat, la nièce a servi le tailleur devant tout le monde.","Votre histoire de ce midi, elle a déjà fait le tour de la place.",1
rumeur_ecoute,surprises_ecoute>=1,1941,"La petite du Bougnat, elle a l’oreille qui traîne. Parlez moins fort quand elle passe.","On dit au café que vous écoutez aux tables, Suzanne. Faites attention à ce qu’on dit de vous.",1
rumeur_mur,vue_recup=1,1942,"La petite du Bougnat, elle fouille dans les murs de la cour. Qu’est-ce qu’elle cherche ?","Ce matin, vous trafiquiez quoi, au mur ? On me l’a déjà raconté deux fois.",1
`,D=`Name,Categorie,Texte,Condition
mem_enjeu_39,enjeu,C’était mon premier jour. Je voulais seulement ne rien casser.,jour=1939
mem_enjeu_41,enjeu,"Ce jour-là, tout le monde chuchotait le même mot : Barbès.",jour=1941
mem_enjeu_42,enjeu,"Le matin de l’étoile, j’avais une enveloppe à remettre aux Blum.",jour=1942
mem_adr_bougnat,adresse,"Le Bougnat : au bout de la place, côté ouest.",etape:J39_030
mem_adr_minot,adresse,"Madame Minot : l’immeuble au nord de la place, troisième étage.",etape:J41_080
mem_adr_librairie,adresse,"La librairie d’Eduardo : la boutique au coin de la place, à deux pas du café.",etape:J41_100
mem_adr_mur,adresse,"Le trou dans le mur : à la sortie de la cour, derrière la pierre descellée.",arme_acceptee=1
mem_adr_blum,adresse,"Les Blum : la ruelle à l’ouest, derrière le barrage.",etape:J42_020
mem_bribe_pologne,bribe,"« Si la Pologne tombe, on y va. » Personne n’y croyait.",entendu:ECOUTE_39_01
mem_bribe_barbes1,bribe,Le métro arrêté du côté de Barbès.,entendu:ECOUTE_41_A_03
mem_bribe_barbes2,bribe,"On a tiré sur un Allemand, sur le quai.",entendu:ECOUTE_41_B_01
mem_bribe_barbes3,bribe,Un officier de marine. Mort. « Ils prendront des gens. »,entendu:ECOUTE_41_C_01
mem_bribe_marcel,bribe,"L’oncle : « Si ton frère passe, tu ne te mêles de rien. »",etape:J41_080
mem_bribe_minot,bribe,Madame Minot : « Vous savez où j’habite. »,minot_contact=1
mem_bribe_barrage,bribe,Madame Minot : ils barrent la ruelle ce soir.,minot_contact=1&etape:J42_070
`,W=`Name,Type,Defaut,Description
minot_confiance,int,0,Monte quand Suzanne parle du quotidien chez Madame Minot
minot_contact,bool,0,Madame Minot est un contact : elle prévient du barrage en 1942
minot_fermee,bool,0,Madame Minot s’est fermée : rumeur des questions
arme_acceptee,bool,0,Suzanne a accepté de cacher l’arme d’Émile
arme_en_main,bool,0,Suzanne porte l’arme
vue_planque,bool,0,Quelqu’un a vu Suzanne cacher l’arme dans le mur
planque_grillee,bool,0,L’anfractuosité ne sert plus en 1942
emile_arrete,bool,0,Émile a été arrêté après le refus de Suzanne
marcel_muet,bool,0,Marcel et Suzanne se parlent à peine
papiers_en_main,bool,0,Suzanne porte l’enveloppe des Blum
blum_servi,bool,0,Suzanne a servi Monsieur Blum malgré Marcel
papiers_livres,bool,0,L’enveloppe est arrivée chez les Blum
surprises_ecoute,int,0,Nombre de fois où une table a surpris Suzanne à écouter sans rien faire
vue_recup,bool,0,Quelqu’un a vu Suzanne reprendre l’enveloppe dans le mur
vu_maintenant,bool,0,Posé par la version 3D juste avant E : un témoin regarde Suzanne en ce moment
`,L=`Name,Type,Libelle,X,Y,Z,Etat1939,Etat1941,Etat1942,Groupe
chambre,lieu,Chambre de bonne,-2800,2400,863,Lucarne ouverte,Lucarne calfeutrée,Lucarne calfeutrée,
chambre_porte,lieu,Porte de la chambre,-2820,2930,863,,,,
chambre_radio,lieu,Le poste de radio,-2712,2192,863,,,,
chambre_journal,lieu,Le journal intime,-2868,2790,863,,,,
escalier,lieu,Porte de l’immeuble,-2199,2786,0,,,,
cour,lieu,La cour,-1750,2550,0,,,,
anfractuosite,lieu,Le mur de la cour,-1240,2250,0,Mur intact,Pierre descellée,Pierre descellée,
place,lieu,La place,300,2600,0,"Animée, petits métiers",Contrôles renforcés,Patrouille,
bougnat,lieu,Le Bougnat,-1460,-640,0,,,,
bougnat_entree,poste,L’entrée du café,-1460,-820,0,,,,
bougnat_comptoir,comptoir,Le comptoir,-1250,-1110,0,,,,
derriere_comptoir,poste,Derrière le comptoir,-1010,-1090,0,,,,
bougnat_table1,table,Table de la banquette,-1450,-1680,0,,,,
bougnat_table2,table,Table du fond,-1104,-1705,0,,,,
bougnat_table3,table,Table du milieu,-1300,-1500,0,,,,
bougnat_table4,table,Table de la porte,-1550,-1100,0,,,,
librairie,lieu,Librairie d’Eduardo,220,-900,0,,,,
minot,lieu,Chez Madame Minot,860,450,0,,,,
blum,lieu,Chez les Blum,-4000,-4300,0,,,,
controle41,lieu,Coin du café,-600,-450,0,Rien,Soldat et sacs de sable,Soldat et sacs de sable,
barrage,lieu,Entrée de la ruelle,-4100,-2450,0,Rien,Rien,Barrage posé,
photo,lieu,Devant le Bougnat,-1460,-250,0,,,,90
ardoise,decor,Ardoise du Bougnat,-855,-1980,150,"Café 1 F / Vin rouge 1,50 F / Limonade 1 F / Omelette 4 F / Plat du jour 8 F / Charbon, bois, livraisons","Café national 1,50 F / Vin 3 F / Plat du jour 14 F / Charbon : sur inscription","Café national / Plat du jour : tickets exigés / Jours sans alcool : mardi, jeudi, samedi",
affiches,decor,Affiches et colonne Morris,460,1260,0,ARC_A017 | ARC_A011 | ARC_A015,ARC_A065 > ARC_A257 | ARC_A057 | ARC_A222,ARC_A092 | ARC_A065 | ARC_A131,
vitres,decor,Vitres,0,0,0,Normales,Calfeutrées,Calfeutrées,
reverberes,decor,Réverbères,850,200,0,Normaux,Peints,Peints,
lumiere,decor,Lumière,0,0,0,Été franc,Été légèrement désaturé,"Printemps, oiseaux",
fenetre_voisine,temoin,Fenêtre de la voisine,-1950,2740,520,,,,
patrouille_b,temoin,Bout de la ronde,-1300,2650,0,,,,
`,x=`Name,Libelle,Lieu1939,Lieu1941,Lieu1942,Temoin,ConeAngle,ConePortee,Condition,Silhouette,Modele,Regard,RegardCible,Chapeau,Tablier,Accessoires,Salut
suzanne,Suzanne,,,,0,0,0,,femme,,,,,,,
suzanne_agee,"Suzanne, des années plus tard",,,,0,0,0,,femme,,,,,,,
marcel,Marcel,derriere_comptoir,derriere_comptoir,derriere_comptoir,0,0,0,,homme,Business_Male_06,,,beret,#2c3d5c,,"Marcel lève le menton sans lâcher son torchon : « Pas maintenant, petite. »"
emile,Émile,bougnat,librairie,bougnat,0,0,0,emile_arrete=0,homme,Male_Adult_02,,,casquette,,,"Émile te sourit, mais il a la tête ailleurs."
gardienne,La gardienne,cour,cour,cour,1,90,1000,,femme,Female_Adult_02,ronde,escalier,,#6a6258,balai,La gardienne hoche la tête et retourne à son balai.
mme_minot,Madame Minot,bougnat_table1,minot,bougnat_table1,0,0,0,,femme,Business_Female_03,,,bibi,,sac,Madame Minot te répond d’un signe de tête. Elle a l’air pressée.
m_minot,Monsieur Minot,bougnat_table1,,,0,0,0,,homme,Business_Male_03,,,feutre,,,Monsieur Minot soulève à peine son chapeau.
blum,Monsieur Blum,bougnat_comptoir,bougnat_table3,bougnat_table3,0,0,0,,homme,Business_Male_04,,,feutre,,etoile@1942,"Monsieur Blum te salue poliment, sans engager la conversation."
eduardo,Eduardo,bougnat_table2,librairie,bougnat,0,0,0,,homme,Male_Adult_07,,,beret,,,Eduardo te fait un clin d’œil et reprend sa lecture.
voisine,La voisine,,fenetre_voisine,fenetre_voisine,1,60,2000,,femme,Female_Adult_11,intermittent,anfractuosite,fichu,,,La voisine fait semblant de ne pas t’avoir vue.
soldat,Soldat,,controle41,barrage,1,90,1500,,soldat,Police_Male_03,balaye,librairie,casque,,ceinturon|fusil,"Le soldat te regarde passer, sans un mot."
soldat_cafe_1,Soldat,,,,0,0,0,,soldat,Police_Male_03,,,casque,,ceinturon,Le soldat lève à peine les yeux de son verre.
soldat_cafe_2,Soldat,,,,0,0,0,,soldat,Police_Male_03,,,casque,,ceinturon,Le soldat lève à peine les yeux de son verre.
patrouille,Patrouille,,,place,1,90,1800,,soldat,Police_Male_03,ronde,patrouille_b,casque,,ceinturon|fusil,Mieux vaut ne pas s’attarder.
habitue_1,Un habitué,bougnat_table2,bougnat_table1,,0,0,0,,homme,Gardener_Male_01,,,casquette,,,L’habitué grommelle un bonjour dans son verre.
habitue_2,Un habitué,bougnat_table2,bougnat_table2,bougnat_table2,0,0,0,,homme,Business_Male_05,,,feutre,,,L’habitué hausse les épaules.
cliente,Une cliente,,bougnat_table2,bougnat_table2,0,0,0,,femme,Female_Adult_15,,,bibi,,sac,"La cliente te rend ton bonjour, du bout des lèvres."
radio,La radio,,,,0,0,0,,homme,,,,,,,
journal,Le journal,,,,0,0,0,,homme,,,,,,,
photo,La photo,,,,0,0,0,,homme,,,,,,,
note,,,,,0,0,0,,homme,,,,,,,
`,j=`Name,Personnage,Lieu,De,A,Condition,Note
photo39_marcel,marcel,photo,J39_100,J39_100,,Tout le quartier devant le Bougnat pour la photo
photo39_emile,emile,photo,J39_100,J39_100,,
photo39_gardienne,gardienne,photo,J39_100,J39_100,,
photo39_mme_minot,mme_minot,photo,J39_100,J39_100,,
photo39_m_minot,m_minot,photo,J39_100,J39_100,,
photo39_blum,blum,photo,J39_100,J39_100,,
photo39_eduardo,eduardo,photo,J39_100,J39_100,,
soldats41_1,soldat_cafe_1,bougnat_table4,J41_070,J41_080,,Des soldats entrent et s'assoient à la table de la porte
soldats41_2,soldat_cafe_2,bougnat_table4,J41_070,J41_080,,
blum42_absent,blum,,J42_000,J42_090,,Monsieur Blum n'est pas encore arrivé
blum42_cafe,blum,bougnat_table3,J42_100,J42_110,,Monsieur Blum entre
blum42_parti,blum,,J42_115,J42_120,,Il remet son chapeau et sort
blum42_soir,blum,blum,J42_130,J42_160,blum_servi=0,Il attend chez lui les papiers
blum42_soir_servi,blum,,J42_130,FIN_010,blum_servi=1,
emile39_entre,emile,bougnat_entree,J39_090,J39_090,,Émile passe la porte du café
`,q=`Name,LieuA,LieuB,LibelleAversB,LibelleBversA
porte_immeuble,chambre_porte,escalier,Descendre dans la cour,Monter à la chambre
`,J=`Name,Objet,X,Y,Z,Lacet,Echelle,Annees,Texte,Largeur,Hauteur
enseigne_bougnat,enseigne,-1230,-680,285,90,1,,LE BOUGNAT / VINS · CAFÉ · LIQUEURS · BOIS & CHARBONS,6.6,0.62
vitre_bougnat,vitre,-1140,-685,175,90,1,,CAFÉ / VINS · CASSE-CROÛTE,3.6,0.8
bandes_bougnat,bandes,-1140,-690,165,90,1,1941|1942,,3.9,1.55
store_bougnat_1,store_banne_rouge,-1040,-680,300,90,1.1,1939,,,
store_bougnat_2,store_banne_rouge,-1240,-680,300,90,1.1,1939,,,
terrasse_table_0,table,-1040,-540,0,180,1,1939,,,
terrasse_chaise_0a,chaise,-978,-540,0,180,1,1939,,,
terrasse_chaise_0b,chaise,-1102,-540,0,0,1,1939,,,
terrasse_table_1,table,-1260,-540,0,180,1,1939,,,
terrasse_chaise_1a,chaise,-1198,-540,0,180,1,1939,,,
terrasse_chaise_1b,chaise,-1322,-540,0,0,1,1939,,,
tonneau_porte,tonneau,-1640,-625,0,180,1,,,,
lampadaire_sud_1,lampadaire,-2400,-2050,0,180,1,,,,
lampadaire_sud_3,lampadaire,-3500,-2050,0,180,1,,,,
lampadaire_sud_4,lampadaire,-2000,-370,0,180,1,,,,
lampadaire_sud_5,lampadaire,-3100,-370,0,180,1,,,,
charrette_sud,charrette,-2950,-1850,0,155,1,,,,
caisse_sud_1,caisse,-1755,-1620,0,180,1,,,,
caisse_sud_2,caisse,-1755,-1620,38,170,1,,,,
sacs_sud_1,sac_charbon,-1770,-2120,0,180,1,,,,
sacs_sud_2,sac_charbon,-1775,-2060,0,140,1,,,,
sacs_sud_3,sac_charbon,-1770,-2090,42,100,1,,,,
tonneau_sud_1,tonneau,-1800,-2220,0,180,1,,,,
tonneau_sud_2,tonneau,-1870,-2260,0,150,1,,,,
borne_sud_1,borne,-1800,-660,0,180,1,,,,
borne_sud_2,borne,-2200,-660,0,180,1,,,,
affiche_sud,affiche,-1725,-1400,170,180,1,,ARC_A011 ;; ARC_A257 ;; ARC_A079,1.0,1.3
affiche_sud_2,affiche,-1725,-1050,170,180,1,,;; ARC_A065 > ARC_A046 ;; ARC_A086,0.9,1.2
banc_place_1,banc,1290,1400,0,0,1,,,,
banc_place_2,banc,1290,2700,0,0,1,,,,
lampadaire_place_0,lampadaire,620,1100,0,180,1,,,,
lampadaire_place_1,candelabre_double,620,2400,0,180,1,,,,
lampadaire_place_2,lampadaire,620,3600,0,180,1,,,,
lampadaire_place_3,lampadaire,1280,3100,0,180,1,,,,
affiche_place,affiche,203,1550,180,0,1,,ARC_A017 ;; ARC_A199 ;; ARC_A113,1.0,1.35
charrette_place,charrette,1050,3300,0,250,1,1939,,,
caisses_place_1,caisse,1350,2950,0,175,1,1939,,,
caisses_place_2,caisse,1340,3020,0,190,1,1939,,,
devanture_librairie,devanture,190,-1021,0,90,1,,DEV_LIBRAIRIE,3.4,
etal_livres,caisse,-40,-930,76,90,1,,,,
etal_livres_pied,table,-40,-930,0,180,1,,,,
linge_cour,linge,-2150,2524,440,180,1,1939|1941,,,
tonneau_cour,tonneau,-2420,2400,0,180,1,,,,
poubelle_cour,tonneau,-2400,2700,0,180,0.8,,,,
jardiniere_minot,jardiniere,905,700,0,180,1,,,,
porte_blum,devanture,-4000,-4300,0,180,1,,DEV_PORTE_BLUM,,
chambre_table,table_chambre,-2730,2195,863,90,1,,,,
chambre_poste,poste_tsf,-2712,2192,937,90,1,,,,
comptoir_journal,document,-990,-1420,107,163,1,1941,ARC_JOURNAL_COMPTOIR_1941,0.36,0.49
cadre_cafe_1,cadre,-1697,-1960,185,0,1,,ARC_A006 ;; ARC_A114 ;; ARC_A114,0.6,0.9
cadre_cafe_2,cadre,-1697,-1640,185,0,1,,ARC_A015 ;; ARC_A047 ;; ARC_A084,0.6,0.9
cadre_cafe_3,cadre,-1697,-1090,185,0,1,,ARC_A012 ;; ARC_A101 ;; ARC_A101,0.6,0.9
cadre_cafe_4,cadre,-1697,-880,185,0,1,,ARC_A017 ;; ARC_A056 ;; ARC_A003,0.6,0.9
chambre_lit,lit_fer,-2868,2790,863,180,1,,,0.9,1.9
chambre_armoire,armoire,-2975,2185,863,90,1,,,1.0,0.5
chambre_valise,valise,-2975,2185,1061,93,1,,,,
chambre_toilette,toilette,-2663,2409,863,189.5,1,,,0.7,0.42
chambre_chaise,chaise,-2735,2252,863,270,1,,,,
chambre_tapis,tapis,-2860,2670,863,90,1,,,,
chambre_lampe,lampe_suspendue,-2800,2450,1040,180,0.55,,,,
chambre_affiche,affiche,-2880,2162,1023,90,1,,ARC_A008,0.5,0.7
chambre_lucarne_39,lucarne_claire,-3050,2406,863,180,1,1939,,1.9,0.3
chambre_lucarne_41,lucarne_bleue,-3050,2406,863,180,1,1941|1942,,1.9,0.3
chambre_porte_bois,porte_chambre,-2820,2972,863,270,1,,,,
doublage_chambre_1,doublage,-2599,2167,863,189.5,1,,,0.668,2.25
doublage_chambre_2,doublage,-2641,2413,863,189.5,1,,,1.681,2.25
doublage_chambre_3,doublage,-2687,2690,863,189.5,1,,,1.297,2.25
doublage_linteau_1,doublage,-2616,2265,1040,189.5,1,,,1.32,0.48
doublage_embrasure_1g,doublage,-2587,2203,863,279.5,1,,,0.36,1.77
doublage_embrasure_1d,doublage,-2609,2333,863,279.5,1,,,0.36,1.77
doublage_linteau_2,doublage,-2665,2561,1040,189.5,1,,,1.32,0.48
doublage_embrasure_2g,doublage,-2637,2499,863,279.5,1,,,0.36,1.77
doublage_embrasure_2d,doublage,-2658,2629,863,279.5,1,,,0.36,1.77
cour_pierre,pierre_descellee,-1278,2256,75,169.9,1,1941|1942,,,
arbre_place_1,arbre,600,1650,0,0,1,,,,
arbre_place_2,arbre,660,2150,0,0,1,,,,
arbre_place_3,arbre,550,3550,0,0,1,,,,
arbre_place_4,arbre,650,4300,0,0,1,,,,
arbre_place_5,arbre,1130,1750,0,0,1,,,,
arbre_place_6,arbre,1200,2380,0,0,1,,,,
arbre_place_7,arbre,1320,3480,0,0,1,,,,
arbre_place_8,arbre,450,850,0,0,1,,,,
devanture_huilerie,devanture,-2170,-305,0,270,1,,DEV_HUILERIE,2.3,
arbre_place_9,arbre,1530,1400,0,0,1,,,,
arbre_place_10,arbre,1530,1850,0,0,1,,,,
arbre_place_11,arbre,1530,2300,0,0,1,,,,
arbre_place_12,arbre,1530,2750,0,0,1,,,,
arbre_place_13,arbre,1530,3200,0,0,1,,,,
banc_place_3,banc,1560,1625,0,0,1,,,,
banc_place_4,banc,1560,2525,0,0,1,,,,
banc_place_5,banc,1560,2975,0,0,1,,,,
lampadaire_releve_1,lampadaire,-5789,10598,0,0,1,,,,
lampadaire_releve_2,lampadaire,780,198,0,0,1,,,,
lampadaire_releve_3,lampadaire,-5719,3378,0,0,1,,,,
lampadaire_releve_4,lampadaire,-2979,5578,0,0,1,,,,
lanterne_blum,lanterne_murale,-4000,-4190,160,180,1,,,,
porte_minot,devanture,926,528,0,180,1,,DEV_PORTE_MINOT,,
mur_cour_ouest,mur,-1845,2060,0,90,1,,,7.8,2.9
`,B=`Name,Type,Titre,Date,Source,Image,Son,Usure,Ratio,Rue,Depuis,Texte,Note,Lien
ARC_TSF_1939,radio,Le poste de TSF,août 1939,,,,0,,,,,Son à fournir : une chanson de l’été 1939.,
ARC_RADIO_PARIS_1941,radio,Radio-Paris,21 août 1941,,,,0,,,,,Son à fournir : communiqué et musique légère.,
ARC_RADIO_PARIS_1942,radio,Radio-Paris,8 juin 1942,,,,0,,,,,Son à fournir. Ordonnance allemande du 29 mai 1942 : étoile obligatoire à partir du 7 juin.,
ARC_CARNET,carnet,Le carnet de Suzanne,,,,,0.15,,,,,Pas une archive : page manuscrite fabriquée à partir de la réplique.,
ARC_JOURNAL_COMPTOIR_1941,journal,Le journal du soir,22 août 1941,,,,0.3,,,,ATTENTAT AU MÉTRO BARBÈS / Un militaire allemand abattu sur le quai / AVIS / Tout Français arrêté sera considéré comme otage,Journal inventé en attendant un vrai fac-similé. Lu le 22 août : l’avis du 22 août y figure.,
ARC_PHOTO_1939,photo,Devant le Bougnat,août 1939,,,,0.2,,,,,Photo de groupe des personnages : à produire depuis le jeu.,
ARC_PHOTO_1942,photo,Devant le Bougnat,juin 1942,,,,0.35,,,,,Photo de groupe des personnages : à produire depuis le jeu.,
ARC_A006,affiche,Messageries maritimes,1939,"Wikimedia Commons · CC0 · Antral, Louis-Robert (1895-1939). Illustrateur",ARC_A006.jpg,,0.25,0.657,1939,,,,https://commons.wikimedia.org/wiki/File:Messageries_maritimes.jpg
ARC_A008,affiche,« Cet âge ingrat » (film),1939,"Wikimedia Commons · CC0 · Koutachy, Joseph (1907-....). Illustrateur",ARC_A008.jpg,,0.3,1.346,1939,,,,"https://commons.wikimedia.org/wiki/File:Cet_%C3%A2ge_ingrat_affiche,_de_Joseph_Koutachy.jpg"
ARC_A009,affiche,« L’Esprit de Sidi-Brahim » (film),1939,Wikimedia Commons · CC0 · Ran (19..-.... ; affichiste). Illustrateur,ARC_A009.jpg,,0.3,0.688,1939,,,,"https://commons.wikimedia.org/wiki/File:Sidi-Brahim_affiche,_de_Ran.jpg"
ARC_A010,affiche,« Haine de gangsters » (film),1939,Wikimedia Commons · CC0,ARC_A010.jpg,,0.3,0.713,1939,,,,"https://commons.wikimedia.org/wiki/File:Haine_de_gangsters_affiche,_non_identifi%C3%A9.jpg"
ARC_A011,affiche,« Au Paramount » (cinéma),1939,Wikimedia Commons · CC0,ARC_A011.jpg,,0.25,0.739,1939,,,,"https://commons.wikimedia.org/wiki/File:Cin%C3%A9ma_Paramount_affiche,_non_identifi%C3%A9.jpg"
ARC_A012,affiche,Dorothy Lamour (cinéma),1939,Wikimedia Commons · CC0,ARC_A012.jpg,,0.25,0.350,1939,,,,"https://commons.wikimedia.org/wiki/File:Portrait_de_Dorothy_Lamour_la_plus_belle_femme_du_monde_affiche,_non_identifi%C3%A9_(2).jpg"
ARC_A015,affiche,"Exposition des Ballets russes de Diaghilew (Arts décoratifs, prolongée jusqu’au 1er juillet 1939)",printemps 1939,"Wikimedia Commons · CC0 · Cocteau, Jean (1889-1963). Lithographe",ARC_A015.jpg,,0.35,0.564,1939,,,,"https://commons.wikimedia.org/wiki/File:Mus%C3%A9e_des_Arts_d%C3%A9coratifs,_Palais_du_Louvre,_107_rue_de_Rivoli._Exposition_Ballets_russes_de_Diaghilew,_organis%C3%A9e_par_Serge_Lifar._Exposition_prolong%C3%A9e_jusq%27au_1er_juillet_1939_pour_la_grande_saison_d.jpg"
ARC_A016,affiche,Ballets russes de Diaghilew,printemps 1939,"Wikimedia Commons · CC0 · Picasso, Pablo (1881-1973). Lithographe",ARC_A016.jpg,,0.35,0.639,1939,,,,"https://commons.wikimedia.org/wiki/File:Mus%C3%A9e_des_Arts_d%C3%A9coratifs,_Palais_du_Louvre._Pavillon_de_Marsan,_107_rue_de_Rivoli._Exposition_Ballets_russes_de_Diaghilew,_organis%C3%A9e_par_Serge_Lifar_mars1939-mai_1939_affiche,_lithographie_de_Pablo_P.jpg"
ARC_A017,affiche,"14 juillet 1939, fête de l’Unité nationale",juillet 1939,Wikimedia Commons · CC0,ARC_A017.jpg,,0.2,0.704,1939,,,,"https://commons.wikimedia.org/wiki/File:14_Quatorze_Juillet_1939._F%C3%AAte_de_l%27Unit%C3%A9_nationale._affiche,_non_identifi%C3%A9.jpg"
ARC_A020,affiche,Cent-cinquantenaire de la Révolution française,1939,"Wikimedia Commons · CC0 · Naudin, Bernard (1876-1946). Illustrateur",ARC_A020.jpg,,0.3,0.759,1939,,,,"https://commons.wikimedia.org/wiki/File:Cent-cinquantenaire_de_la_R%C3%A9volution_fran%C3%A7aise,_1789-1939_affiche,_Bernard_Naudin.jpg"
ARC_A021,affiche,Journée nationale du blessé et mutilé,avril 1939,Wikimedia Commons · CC0,ARC_A021.jpg,,0.35,0.819,1939,,,,"https://commons.wikimedia.org/wiki/File:Journ%C3%A9e_nationale_du_bless%C3%A9_et_mutil%C3%A9._2_avril_1939_affiche,_non_identifi%C3%A9.jpg"
ARC_A002,avis,Secours national : « Des bébés sans langes… »,1940,"Wikimedia Commons · CC0 · Imprimerie Lang, Blanchong et Cie, imprimeur",ARC_A002.jpg,,0.4,0.684,1941,,,,"https://commons.wikimedia.org/wiki/File:DES_BEBES_SANS_LANGES.._DES_VIEILLARDS_SANS_MANTEAUX.._DES_PRISONNIERS_SANS_COUVERTURES_L%27EMOUVANT_appel_du_mar%C3%A9ch,_2021.0.117.jpg"
ARC_A026,affiche,« Avec ce de Gaulle-là… »,1940,Wikimedia Commons · CC0,ARC_A026.jpg,,0.45,0.690,1941,,,,"https://commons.wikimedia.org/wiki/File:Avec_ce_de_Gaulle_l%C3%A0,_vous_ne_prendrez_rien_M._Mrs._affiche,_non_identifi%C3%A9.jpg"
ARC_A027,affiche,« Grâce aux Anglais… notre chemin de croix »,1940,Wikimedia Commons · CC0,ARC_A027.jpg,,0.45,0.773,1941,,,,"https://commons.wikimedia.org/wiki/File:Gr%C3%A2ce_aux_Anglais._votre_chemin_de_croix_(Jeanne_d%27Arc_br%C3%BBl%C3%A9e,_Napol%C3%A9on,_soldat)_affiche,_non_identifi%C3%A9.jpg"
ARC_A028,affiche,« Le Maréchal Pétain a parlé aux jeunes » (message radiodiffusé),décembre 1940,Wikimedia Commons · CC0,ARC_A028.jpg,,0.4,0.688,1941,,,,"https://commons.wikimedia.org/wiki/File:Le_Mar%C3%A9chal_P%C3%A9tain_a_parl%C3%A9_aux_jeunes._message_radiodiffus%C3%A9_le_29_d%C3%A9cembre_1940_affiche,_non_identifi%C3%A9.jpg"
ARC_A046,avis,Appel à la population,11 juin 1941,"Wikimedia Commons · CC0 · Imprimerie Chaix, imprimeur",ARC_A046.jpg,,0.25,0.768,1941,,,,"https://commons.wikimedia.org/wiki/File:ETAT_FRANCAIS_APPEL_A_LA_POPULATION_Paris,_le_11_Juin_1941._Nous_allons_vivre_bient%C3%B4t_des_jours_anniversaires_ravi-_,_2021.0.107.jpg"
ARC_A047,avis,Arrêté : affichage des prix des denrées taxées,1941,"Wikimedia Commons · CC0 · Imprimerie Chaix, imprimeur",ARC_A047.jpg,,0.3,0.672,1941,,,,"https://commons.wikimedia.org/wiki/File:ETAT_FRANCAIS_PREFECTURE_DE_POLICE_DIRECTION_DE_L%27HYGIENE,_DU_COMMERCE_ET_DU_TRAVAIL_-_COMITE_DEPARTEMENTAL_DES_PRIX_,_2021.0.110.jpg"
ARC_A056,avis,Arrêté : organisation de la défense passive,1941,"Wikimedia Commons · CC0 · Imprimerie Chaix, imprimeur",ARC_A056.jpg,,0.35,0.745,1941,,,,"https://commons.wikimedia.org/wiki/File:ETAT_FRANCAIS_PREFECTURE_DE_POLICE_SECRETARIAT_GENERAL_PERMANENT_DE_LA_DEFENSE_PASSIVE_ARR%C3%8ATE_CONCERNANT_L%27ORGANISA,_2022.0.241.jpg"
ARC_A057,affiche,Avis du commandant militaire allemand : le Parti communiste,14 août 1941,Wikimedia Commons · CC0,ARC_A057.jpg,,0.25,0.689,1941|1942,,,,"https://commons.wikimedia.org/wiki/File:Avis_du_Milit%C3%A4rbefehlshaber_en_France_-_General_der_Infanterie_von_St%C3%BClpnagel_-_concernant_le_Parti_communiste_fran%C3%A7ais,_1994.250.jpg"
ARC_A058,affiche,« Métro Journal » (actualités),1940,"Wikimedia Commons · CC0 · Bénari, Joseph (19..-....). Illustrateur",ARC_A058.jpg,,0.4,0.712,1941,,,,"https://commons.wikimedia.org/wiki/File:M%C3%A9tro_Journal_affiche,_de_B%C3%A9nari.jpg"
ARC_A059,affiche,Les Actualités mondiales,1941,Wikimedia Commons · CC0,ARC_A059.jpg,,0.35,0.702,1941|1942,,,,"https://commons.wikimedia.org/wiki/File:Actualit%C3%A9s_mondiales_affiche,_non_identifi%C3%A9.jpg"
ARC_A060,affiche,Bons du Trésor : « Aidez-nous à reconstruire la France »,1941,Wikimedia Commons · CC0,ARC_A060.jpg,,0.35,1.372,1941|1942,,,,"https://commons.wikimedia.org/wiki/File:Aidez-nous_%C3%A0_reconstruire_la_France,_souscrivez_aux_Bons_du_Tr%C3%A9sor_affiche,_non_identifi%C3%A9.jpg"
ARC_A062,affiche,« Qui a jeté la première bombe ? »,1940,Wikimedia Commons · CC0,ARC_A062.jpg,,0.45,1.429,1941,,,,"https://commons.wikimedia.org/wiki/File:Qui_a_jet%C3%A9_la_premi%C3%A8re_bombe_sur_la_population_civile_1_12_janvier_1940_Westerland._affiche,_non_identifi%C3%A9.jpg"
ARC_A064,affiche,« Aujourd’hui du travail, demain des économies »,Wikimedia Commons · CC0,ARC_A064.jpg,,0.35,0.750,1941|1942,,,,"https://commons.wikimedia.org/wiki/File:Aujourd%27hui_du_travail_Demain_des_%C3%A9conomies._affiche,_non_identifi%C3%A9.jpg"
ARC_A066,affiche,Discours du maréchal Pétain à Saint-Étienne,mars 1941,Wikimedia Commons · CC0,ARC_A066.jpg,,0.35,0.697,1941|1942,,,,"https://commons.wikimedia.org/wiki/File:Discours_de_Philippe_Petain_Je_vous_ai_dit_%C3%A0_Saint_Etienne_On_ne_peut_faire_dispara%C3%AEtre_la_lutte_des_classes_qu%27en_faisant_dispara%C3%AEtre._Ph._P%C3%A9tain_affiche,_non_identifi%C3%A9.jpg"
ARC_A101,affiche,Toni-Banan (réclame),1941,Wikimedia Commons · CC0,ARC_A101.jpg,,0.3,0.673,1941|1942,,,,"https://commons.wikimedia.org/wiki/File:Toni-Banan%27,_le_meilleur_d%C3%A9jeuner_du_monde._affiche,_non_identifi%C3%A9.jpg"
ARC_A103,affiche,Semaine du livre français,1941,"Wikimedia Commons · CC0 · Pécoud, André (1880-1951). Illustrateur",ARC_A103.jpg,,0.3,1.470,1941,,,,"https://commons.wikimedia.org/wiki/File:Semaine_du_livre_fran%C3%A7ais,_demandez_les_livres_Hachette_pour_les_enfants_affiche,_A._P%C3%A9coud.jpg"
ARC_A104,affiche,« Reconstruisons » : bons du Trésor,1941,Wikimedia Commons · CC0,ARC_A104.jpg,,0.3,0.770,1941|1942,,,,"https://commons.wikimedia.org/wiki/File:Reconstruisons._Souscrivez_aux_bons_du_Tr%C3%A9sor_affiche,_non_identifi%C3%A9.jpg"
ARC_A106,affiche,« Le Maréchal a dit… le Maréchal a fait »,1941,Wikimedia Commons · CC0,ARC_A106.jpg,,0.3,1.357,1941|1942,,,,"https://commons.wikimedia.org/wiki/File:Le_Mar%C3%A9chal_a_dit._Le_Mar%C3%A9chal_a_fait._Le_Mar%C3%A9chal_tient_ses_promesses_affiche,_non_identifi%C3%A9.jpg"
ARC_A109,affiche,Journée des mères,mai 1941,Wikimedia Commons · CC0,ARC_A109.jpg,,0.3,0.721,1941,,,,"https://commons.wikimedia.org/wiki/File:Journ%C3%A9e_des_m%C3%A8res_25_mai_1941_affiche,_non_identifi%C3%A9.jpg"
ARC_A110,affiche,Service civique rural : « Pour que vive la France »,1941,Wikimedia Commons · CC0,ARC_A110.jpg,,0.3,0.759,1941|1942,,,,"https://commons.wikimedia.org/wiki/File:Pour_que_vive_la_France._Service_civique_rural._affiche,_non_identifi%C3%A9.jpg"
ARC_A114,affiche,Georges Thill (disques Columbia),1941,Wikimedia Commons · CC0,ARC_A114.jpg,,0.3,0.708,1941|1942,,,,"https://commons.wikimedia.org/wiki/File:Georges_Thill,_exclusivit%C3%A9_Columbia_affiche,_non_identifi%C3%A9.jpg"
ARC_A115,affiche,Ligue française : « France, prends garde aux revenants ! »,"Wikimedia Commons · Public domain · Cerrutti, Henri (18..-19.) (Illustrateur)",ARC_A115.jpg,,0.35,0.746,1941,,,,https://commons.wikimedia.org/wiki/File:Ligue_fran%C3%A7aise_-_France_prends_garde_aux_revenants.jpg
ARC_A199,affiche,Allocution radiodiffusée du maréchal Pétain,30 octobre 1940,Wikimedia Commons · Public domain,ARC_A199.jpg,,0.35,0.789,1941,,,,https://commons.wikimedia.org/wiki/File:Affiche_allocution_radiodiffus%C3%A9e_de_P%C3%A9tain_-_30_octobre_1940.jpg
ARC_A222,affiche,"« 1er mai, fête du travail : je tiens les promesses »",mai 1941,"Wikimedia Commons · Public domain · Coudon, Roland (1897-1954). Illustrateur",ARC_A222.jpg,,0.35,0.766,1941,,,,"https://commons.wikimedia.org/wiki/File:1%C2%B0_(Premier)_mai._F%C3%AAte_du_travail._Je_tiens_les_promesses,_m%C3%AAme_celles_des_autres_-_affiche_-_Roland_Coudon_-_btv1b90106954.jpg"
ARC_A224,affiche,Révolution nationale,1941,Wikimedia Commons · Public domain · R. Vachet,ARC_A224.jpg,,0.35,1.360,1941|1942,,,,https://commons.wikimedia.org/wiki/File:Revolution_Nationale_propaganda_poster.jpg
ARC_A257,affiche,"« Mardi 12 août 1941, le maréchal Pétain décide… » (discours radiodiffusé)",août 1941,"Wikimedia Commons · Public domain · Coudon, Roland (1897-1954). Illustrateur",ARC_A257.jpg,,0.2,0.690,1941|1942,,,,https://commons.wikimedia.org/wiki/File:Mardi_12_ao%C3%BBt_1941._Le_Mar%C3%A9chal_P%C3%A9tain_d%C3%A9cide..._-_affiche_-_Roland_Coudon_-_btv1b90132874.jpg
ARC_A258,affiche,Darlan : « Aidez-moi à les libérer »,1941,"Wikimedia Commons · Public domain · Coudon, Roland (1897-1954). Illustrateur",ARC_A258.jpg,,0.3,0.641,1941|1942,,,,https://commons.wikimedia.org/wiki/File:Prisonniers_lib%C3%A9r%C3%A9s..._aidez-moi..._en_soutenant_la_politique_du_gouvernement_F._Darlan_-_affiche_-_Roland_Coudon_-_btv1b9003344f.jpg
ARC_A065,affiche,Avis : les Français arrêtés sont considérés comme otages,22 août 1941,Wikimedia Commons · CC0,ARC_A065.jpg,,0.15,1.458,1941|1942,1941-08-22,,,"https://commons.wikimedia.org/wiki/File:Avis._Le_21_ao%C3%BBt_au_matin_un_membre_de_l%27arm%C3%A9e_allemande_a_%C3%A9t%C3%A9_victime_d%27un_assassinat_%C3%A0_Paris._affiche,_non_identifi%C3%A9.jpg"
ARC_A086,avis,Appel à la population après les attentats,automne 1941,"Wikimedia Commons · CC0 · Imprimerie Chaix, imprimeur",ARC_A086.jpg,,0.35,0.698,1942,,,,"https://commons.wikimedia.org/wiki/File:ETAT_FRANCAIS_PREFECTURE_DE_POLICEAPPEL_A_LA_POPULATION_Depuis_plusieurs_jours,_plusieurs_attentats_ont_%C3%A9t%C3%A9_commis_,_2021.0.120.jpg"
ARC_A092,avis,Ordonnance relative au contrôle des Juifs,fin 1941,"Wikimedia Commons · CC0 · Imprimerie Chaix, imprimeur",ARC_A092.jpg,,0.3,0.762,1942,,,,"https://commons.wikimedia.org/wiki/File:ETAT_FRANCAIS_TRAVAIL_-_FAMILLE_-_PATRIE_PREFECTURE_DE_POLICE_DIRECTION_DES_AFFAIRES_ADMINISTRATIVES_DE_POLICE_GENERA,_2022.0.260.jpg"
ARC_A003,avis,Arrêté : signalisation des caves (défense passive),1942,"Wikimedia Commons · CC0 · Imprimerie Chaix, imprimeur",ARC_A003.jpg,,0.25,0.664,1942,,,,"https://commons.wikimedia.org/wiki/File:ETAT_FRANCAIS_PREFECTURE_DE_POLICE_SECRETARIAT_GENERAL_PERMANENT_DE_LA_DEFENSE_PASSIVE_ARR%C3%8ATE_PRESCRIVANT_LA_Signal,_2021.0.127.jpg"
ARC_A084,avis,Arrêté : files d’attente et cartes de priorité,16 janvier 1942,"Wikimedia Commons · CC0 · Imprimerie Chaix, imprimeur",ARC_A084.jpg,,0.25,0.668,1942,,,,"https://commons.wikimedia.org/wiki/File:ETAT_FRANCAIS_PREFECTURE_DE_POLICE_DIRECTION_DE_L%27HYGIENE,_DU_COMMERCE_ET_DU_TRAVAIL_-_SOUS-DIRECTION_DES_HALLES,_MARC,_2021.0.109.jpg"
ARC_A079,affiche,« Confiance… ses amputations se poursuivent méthodiquement »,1942,Wikimedia Commons · Public domain,ARC_A079.jpg,,0.3,0.733,1942,,,,https://commons.wikimedia.org/wiki/File:Confiance..._Ses_amputations_se_poursuivent_m%C3%A9thodiquement.jpg
ARC_A113,affiche,LVF : « Écoutez l’appel du Maréchal »,1942,Wikimedia Commons · CC0,ARC_A113.jpg,,0.25,0.751,1942,,,,"https://commons.wikimedia.org/wiki/File:Ecoutez_l%27appel_du_Mar%C3%A9chal._Il_est_indispensable_que_le_bolch%C3%A9visme_soit_battu._Engagez_vous_dans_la_L%C3%A9gion_des_Volontaires_Fran%C3%A7ais_contre_le_bolch%C3%A9visme_affiche,_non_identifi%C3%A9.jpg"
ARC_A131,affiche,« Pourquoi chercher du travail en Allemagne ? »,1942,"Wikimedia Commons · CC0 · G. Mazeyrie (imprimerie), imprimeur",ARC_A131.jpg,,0.25,0.748,1942,,,,"https://commons.wikimedia.org/wiki/File:POURQUOI_CHERCHER_DU_TRAVAIL_EN_ALLEMAGNE,_2022.0.244.jpg"
ARC_A134,affiche,« Le Pavillon brûle » (film),1942,Wikimedia Commons · CC0 · Reno (1884-1953). Illustrateur,ARC_A134.jpg,,0.3,0.774,1942,,,,"https://commons.wikimedia.org/wiki/File:Le_pavillon_br%C3%BBle_affiche,_de_Reno.jpg"
`,k=`Name,Date,Annee
1939,1939-08-24,1939
1941,1941-08-21,1941
1941b,1941-08-22,1941
1942,1942-06-08,1942
fin,1942-06-08,1942
`,U=`Name,Genre,Enseigne,Couleur,Fermee,Etalage,Store,Modele,ModeleFerme,Image
DEV_BOULANGERIE,boutique,BOULANGERIE · PÂTISSERIE,#6b2a22,,pain,lambrequin,devanture_mtm,devanture_mtm_rideau,DEV_BOULANGERIE|DEV_BOULANGERIE_41
DEV_CREMERIE,boutique,CRÈMERIE · BEURRE · ŒUFS · FROMAGES,#2f4f3a,,cremerie,store_banne_rouge,devanture_mtm,devanture_mtm_rideau,DEV_CREMERIE
DEV_MERCERIE,boutique,MERCERIE · BONNETERIE,#34405c,,,store_banne_rouge,devanture_mtm,devanture_mtm_rideau,
DEV_QUINCAILLERIE,boutique,QUINCAILLERIE · COULEURS,#4a3b2a,1942,paniers,store_banne_rouge,devanture_mtm,devanture_mtm_rideau,
DEV_COIFFEUR,boutique,COIFFEUR · DAMES ET MESSIEURS,#1f3b4a,,,,devanture_mtm,devanture_mtm_rideau,
DEV_CORDONNERIE,boutique,CORDONNERIE · RESSEMELAGE,#5a3a20,,,,,,
DEV_HERBORISTERIE,boutique,HERBORISTERIE,#33503a,,plantes,store_banne_rouge,devanture_mtm,devanture_mtm_rideau,
DEV_TEINTURERIE,boutique,TEINTURERIE · NETTOYAGE,#5c2f3f,1941|1942,,,devanture_mtm,devanture_mtm_rideau,
DEV_BOUCHERIE,boutique,BOUCHERIE,#7a1f1a,1942,,store_banne_rouge,devanture_mtm,devanture_mtm_rideau,
DEV_PAPETERIE,boutique,PAPETERIE · JOURNAUX,#2a3a50,,journaux,store_banne_rouge,devanture_mtm,devanture_mtm_rideau,
DEV_HORLOGERIE,boutique,HORLOGERIE · BIJOUTERIE,#2b2b2b,1941|1942,,,devanture_mtm,devanture_mtm_rideau,
DEV_FRUITS,boutique,FRUITS ET PRIMEURS,#3d5a2a,,primeur,store_banne_rouge,devanture_mtm,devanture_mtm_rideau,
DEV_CHARCUTERIE,boutique,CHARCUTERIE · SALAISONS,#6a2420,,,store_banne_rouge,devanture_mtm,devanture_mtm_rideau,
DEV_LAITERIE,boutique,LAITERIE · CRÈME FRAÎCHE,#3c5566,,cremerie,store_banne_rouge,devanture_mtm,devanture_mtm_rideau,
DEV_PHARMACIE,boutique,PHARMACIE,#25483a,,,,devanture_mtm,devanture_mtm_rideau,
DEV_CHAPELLERIE,boutique,CHAPELLERIE · MODES,#4b3350,1942,,store_banne_rouge,devanture_mtm,devanture_mtm_rideau,
DEV_PHOTOGRAPHE,boutique,PHOTOGRAPHIE · CARTES POSTALES,#2d2d36,,,,devanture_mtm,devanture_mtm_rideau,
DEV_BLANCHISSERIE,boutique,BLANCHISSERIE,#47607a,,paniers,,devanture_mtm,devanture_mtm_rideau,
DEV_VINS,boutique,VINS · CHARBONS · BOIS,#3a2e22,,charbon,store_banne_rouge,devanture_mtm,devanture_mtm_rideau,
DEV_TAPISSIER,boutique,TAPISSIER · LITERIE,#5a4636,1941|1942,,,devanture_mtm,devanture_mtm_rideau,
DEV_PORTE_1,porte,,#7a5a40,,,,,,
DEV_PORTE_2,porte,,#4f6a55,,,,,,
DEV_PORTE_3,porte,,#8a6446,,,,,,
DEV_PORTE_4,porte,,#56607a,,,,,,
DEV_LIBRAIRIE,boutique,LIBRAIRIE · LIVRES ANCIENS & MODERNES,#22302a,,livres,store_banne_rouge,,,
DEV_PORTE_MINOT,porte,,#a87850,,,,,,
DEV_PORTE_BLUM,portillon,,#7fa890,,,,,,
DEV_PORTE_COUR,porte,,#4f6a55,,,,,,
DEV_HUILERIE,boutique,HUILERIE SAINT-MICHEL,#2f4a3e,,,,huilerie_saint_michel,,
DEV_EPICERIE,boutique,ÉPICERIE GÉNÉRALE,#2c3442,,primeur,,,,
`,w=`Name,Modele,X,Y,Z,Lacet
IMM_001,HER_J_J1,70,3500,0,270.0
IMM_002,HER_NO_NW1,-470,2300,0,90.0
IMM_003,HER_A_E2b,100,5270,0,0.0
IMM_004,HER_A_W1b,100,4564,0,0.0
IMM_005,HER_NO_NW2,-3270,5200,0,90.0
IMM_006,HER_A_E2b,-4400,3830,0,180.0
IMM_007,HER_NO_N1,1800,970,0,0.0
IMM_008,HER_A_W1a,1800,256,0,0.0
IMM_009,HER_NO_W1a,1000,-370,0,180.0
IMM_010,HER_A_W1b,1770,-400,0,270.0
IMM_011,HER_A_E2b,350,3602,0,290.0
IMM_012,HER_A_W1a,-595,3257,0,290.0
IMM_013,HER_NO_N1,-79,4868,0,20.0
IMM_014,HER_PS_b,165,4197,0,20.0
IMM_015,HER_FG_a,-1235,3056,0,200.0
IMM_016,HER_A_W1b,376,-1021,0,90.0
IMM_017,HER_A_W1a,-554,-2046,0,180.0
IMM_018,HER_NO_N1,1028,-2076,0,270.0
IMM_019,HER_A_E1a,314,-2076,0,270.0
IMM_020,HER_PS_b,-2128,776,0,90.0
IMM_021,HER_NO_NW1,-1438,3877,0,280.0
IMM_022,HER_NO_W1a,-2528,5418,0,100.0
IMM_023,HER_J_J1,-2994,5146,0,120.0
IMM_024,HER_NO_NW2,-2142,1349,0,0.0
IMM_025,HER_PS_b,-3278,1379,0,90.0
IMM_026,HER_A_W1b,-2172,-327,0,270.0
IMM_027,HER_A_E1a,-3178,-327,0,270.0
IMM_028,HER_PS_b,450,2218,0,350.0
IMM_029,HER_A_E1a,267,1178,0,350.0
IMM_030,HER_NO_N2,-1097,2521,0,80.0
IMM_031,HER_A_W1a,-356,2391,0,80.0
IMM_032,HER_NO_N2,-1527,835,0,170.0
IMM_033,HER_FG_a,197,1165,0,0.0
IMM_034,HER_J_J1,197,509,0,0.0
IMM_035,HER_A_E1a,-1509,658,0,180.0
IMM_036,HER_NO_NW1,167,-72,0,270.0
IMM_037,HER_PS_b,-3330,2027,0,20.0
IMM_038,HER_A_E1a,-3471,2853,0,10.0
IMM_039,HER_PS_b,-3118,2917,0,310.0
IMM_040,HER_NO_W1a,-4833,3706,0,130.0
`,z=`Name,Fichier,Largeur,Profondeur,Hauteur,Teinte,Triangles
HER_A_E1a,A_E1a.glb,6.04,6.0,10.12,jaune,38760
HER_A_E2b,A_E2b.glb,7.04,4.0,9.59,rose,56302
HER_A_W1a,A_W1a.glb,6.04,6.0,10.33,gris,37358
HER_A_W1b,A_W1b.glb,6.04,6.0,12.29,blanc,59314
HER_FG_a,FG_a.glb,6.54,7.0,12.95,rose,61512
HER_J_J1,J_J1.glb,5.04,7.0,13.17,blanc,56870
HER_NO_N1,NO_N1.glb,7.12,6.5,12.74,gris,61318
HER_NO_N2,NO_N2.glb,7.5,6.5,13.15,jaune,58382
HER_NO_NW1,NO_NW1.glb,5.72,6.5,12.84,ocre,35518
HER_NO_NW2,NO_NW2.glb,6.85,6.5,10.82,rose,40790
HER_NO_W1a,NO_W1a.glb,5.8,6.5,13.0,jaune,57490
HER_PS_b,PS_b.glb,5.54,8.0,10.29,gris,38084
`,V=`Name,Fichier,Echelle,Rotation,DecalageY,Centrer,Masquer,Note
lampadaire,sm_StreetLamp_02_01,0.85,0,0,,,Candélabre parisien à une lanterne (pack Paris)
lanterne_murale,sm_StreetLamp_03_01,0.8,-90,1.0,,,Console murale et lanterne (pack Paris)
borne,sm_Bollard_01_01,1,0,0,,,Borne en fonte (pack Paris)
table,sm_Table_01_02,0.87,0,0,,,Guéridon de bistrot plateau marbre (pack Paris)
chaise,sm_WickerChair_01_01,1,-90,0,,,Chaise de bistrot en rotin (pack Paris)
lampe_suspendue,sm_LampHanging_01_01,1,0,1.2,,,Suspension en opaline (pack Paris)
caisse,sm_Chest_01_01,0.6,0,0,1,,Caisse en bois (pack Paris)
colonne_morris,sm_ColumnAdvertising_01_01,1.3,0,0,,mi_ColumnAdvertising_01_03,Colonne Morris ; les affiches du jeu se collent sur le fût (pack Paris)
grille_arbre,sm_TreeGrate_01_01,0.6,0,0,1,mi_Sidewalk_01_01,Grille d'arbre en fonte (pack Paris)
cagette,sm_WoodenBox_01_01,2.1,90,0,1,,Cagette de bois (pack Paris), en long vers la rue
corbeille_pain,sm_BakeryBasket_01_01,1,0,0,1,,Corbeille à pain en osier sur pied (pack Paris)
panier,SM_Basket,0.26,0,0,1,,Panier d'osier à deux anses (pack ParisStreet, réduit)
lambrequin_boulangerie,SM_TendaBoulangerie,1,180,0,1,,Lambrequin « Boulangerie » au-dessus de la vitrine
plaque_egout,sm_Manhole_01_01,1,0,0.005,1,,Plaque d'égout dans son cadre de pavés (pack Paris)
candelabre_double,sm_StreetLamp_02_02,0.85,0,0,,,Candélabre parisien à deux lanternes (pack Paris)
sm_BalconyBarrier_01_01,sm_BalconyBarrier_01_01,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_CanalWall_01_02_Top_04,sm_CanalWall_01_02_Top_04,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_CanalWall_01_02_Top_05,sm_CanalWall_01_02_Top_05,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Door_01_03_Entrance_01,sm_Door_01_03_Entrance_01,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Elevation_01_01_Wall_01,sm_Elevation_01_01_Wall_01,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Elevation_01_02_Wall_01,sm_Elevation_01_02_Wall_01,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Elevation_01_03_WallCorner_01,sm_Elevation_01_03_WallCorner_01,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Elevation_01_03_WallCorner_02,sm_Elevation_01_03_WallCorner_02,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Elevation_01_03_Wall_01,sm_Elevation_01_03_Wall_01,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Elevation_01_04_WallCorner_01,sm_Elevation_01_04_WallCorner_01,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Elevation_01_04_WallCorner_02,sm_Elevation_01_04_WallCorner_02,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Elevation_01_04_Wall_01,sm_Elevation_01_04_Wall_01,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Gutter_01_01,sm_Gutter_01_01,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Gutter_01_02,sm_Gutter_01_02,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_RestaurantFront_01_01,sm_RestaurantFront_01_01,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_RestaurantFront_01_02,sm_RestaurantFront_01_02,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_RestaurantFront_01_04,sm_RestaurantFront_01_04,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_RestaurantFront_01_08,sm_RestaurantFront_01_08,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_RestaurantFront_01_09,sm_RestaurantFront_01_09,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Roof_01_01_Main_01,sm_Roof_01_01_Main_01,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Roof_01_03_MainCorner_01,sm_Roof_01_03_MainCorner_01,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Roof_01_04_MainCorner_02,sm_Roof_01_04_MainCorner_02,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Roof_01_05_Front_01,sm_Roof_01_05_Front_01,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Roof_01_06_Front_02,sm_Roof_01_06_Front_02,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Roof_01_07_Corner_01,sm_Roof_01_07_Corner_01,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Roof_01_08_Corner_02,sm_Roof_01_08_Corner_02,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Roof_02_10_Chimney_01,sm_Roof_02_10_Chimney_01,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Roof_02_11_Chimney_01,sm_Roof_02_11_Chimney_01,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Roof_02_12_Chimney_01,sm_Roof_02_12_Chimney_01,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Shopfront_02_01,sm_Shopfront_02_01,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Shopfront_02_02,sm_Shopfront_02_02,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Shopfront_02_03,sm_Shopfront_02_03,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Shopfront_02_04_Door,sm_Shopfront_02_04_Door,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Shopfront_02_05_Door,sm_Shopfront_02_05_Door,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Shopfront_02_05_Window,sm_Shopfront_02_05_Window,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Window_01_04,sm_Window_01_04,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Window_01_06,sm_Window_01_06,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Window_01_09_Shutter_01,sm_Window_01_09_Shutter_01,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Window_01_09_Shutter_02,sm_Window_01_09_Shutter_02,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Window_01_10_Shutter_04,sm_Window_01_10_Shutter_04,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Window_01_11_Shutter_01,sm_Window_01_11_Shutter_01,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Window_01_11_Shutter_02,sm_Window_01_11_Shutter_02,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Window_01_11_Shutter_04,sm_Window_01_11_Shutter_04,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
sm_Window_02_03,sm_Window_02_03,1,0,0,,,Map d'Eloi : posé à la place exacte du relevé
store_banne_rouge,sm_WindowUmbrella_02_01,1,-90,0,1,,Store banne rouge (pack Paris)
devanture_mtm,SM_MTM_Devanture,1,90,0,1,,Devanture du kit Montmartre (SF5GASP), ouverte
devanture_mtm_rideau,SM_MTM_Devanture_Rideau,1,90,0,1,,Devanture du kit Montmartre, rideau de fer baissé
huilerie_saint_michel,huilerie_st_michael_storefront_shopfront,1,-90,0,1,,Devanture de l'Huilerie Saint-Michel (SF5GASP)
cordonnerie,cordonnerie_shopfront_cordonnerie_shopfront,1,-90,0,1,,Devanture de cordonnerie (SF5GASP)
epicerie,cordonnerie_shopfront_epicerie,1,-90,0,1,,Même devanture, texture « Épicerie générale » (SF5GASP)
pbh_j,pbh_j,1,0,0,,,Immeuble de la map d'Eloi (Buildings_Import, SF5GASP, allégé)
pbh_k,pbh_k,1,0,0,,,Immeuble de la map d'Eloi (Buildings_Import, SF5GASP, allégé)
Combined_72913C9C,Combined_72913C9C,1,0,0,,,Immeuble de la map d'Eloi (Buildings_Import, SF5GASP, allégé)
SM_Door_01,SM_Door_01,1,0,0,,,Immeuble de la map d'Eloi (Buildings_Import, SF5GASP, allégé)
porte_immeuble_mtm,SM_MTM_Porte_Immeuble_Peinte,1,90,0,1,,Kit Montmartre (SF5GASP)
porte_cochere_mtm,SM_MTM_Porte_Cochere_Peinte,1,90,0,1,,Kit Montmartre (SF5GASP)
fenetre_rdc,SM_MTM_Fenetre_FR,1,90,0,1,,Kit Montmartre (SF5GASP)
barreaux_rdc,SM_MTM_Barreaux_FR,1,90,0,1,,Kit Montmartre (SF5GASP)
fenetre_etage,SM_MTM_Fenetre_F,1,90,0,1,,Kit Montmartre (SF5GASP)
persiennes_ouvertes,SM_MTM_Persiennes_F_Ouvertes,1,90,0,1,,Kit Montmartre (SF5GASP)
persiennes_fermees,SM_MTM_Persiennes_F_Fermees,1,90,0,1,,Kit Montmartre (SF5GASP)
persiennes_entrouvertes,SM_MTM_Persiennes_F_Entrouvertes,1,90,0,1,,Kit Montmartre (SF5GASP)
soupirail,SM_MTM_Soupirail,1,90,0,1,,Kit Montmartre (SF5GASP)
comptoir_module,sm_Counter_01_05,1,-90,0,1,,Module de comptoir bois et marbre (pack Paris, Restaurant)
comptoir_bout,sm_Counter_01_12,1,90,0,1,,Joue de comptoir (pack Paris)
barre_comptoir,sm_CounterRailing_01_01,1,90,0,1,,Barre de pied en laiton (pack Paris)
lambris_panneau,sm_Beadboard_01_01,1,90,0,1,,Lambris à lames (pack Paris)
applique,sm_LampSconce_01_01,1,90,0,1,,Applique murale en opaline (pack Paris)
Newspaper,Newspaper,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
S_Wooden_Chair_uknkaffaw_lod3_Var1,S_Wooden_Chair_uknkaffaw_lod3_Var1,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Beadboard_01_01,sm_Beadboard_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Beadboard_01_02,sm_Beadboard_01_02,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Beadboard_01_03,sm_Beadboard_01_03,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Beadboard_01_04,sm_Beadboard_01_04,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Beadboard_01_05,sm_Beadboard_01_05,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Beadboard_01_06,sm_Beadboard_01_06,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Beadboard_01_07,sm_Beadboard_01_07,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Beadboard_01_08,sm_Beadboard_01_08,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Beadboard_01_09,sm_Beadboard_01_09,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Beadboard_01_10,sm_Beadboard_01_10,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Beadboard_01_11,sm_Beadboard_01_11,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Beadboard_01_12,sm_Beadboard_01_12,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Books_01_01,sm_Books_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Books_01_02,sm_Books_01_02,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Bottle_01_01,sm_Bottle_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Bottle_01_02,sm_Bottle_01_02,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Bottle_01_03,sm_Bottle_01_03,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Bottle_01_04,sm_Bottle_01_04,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_CeilingPanel_01_01,sm_CeilingPanel_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_CounterRailing_01_01,sm_CounterRailing_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_CounterRailing_01_02,sm_CounterRailing_01_02,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_CounterRailing_01_03,sm_CounterRailing_01_03,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_CounterRailing_01_04,sm_CounterRailing_01_04,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_CounterRailing_01_05,sm_CounterRailing_01_05,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_CounterRailing_01_06,sm_CounterRailing_01_06,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Counter_01_01,sm_Counter_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Counter_01_02,sm_Counter_01_02,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Counter_01_06,sm_Counter_01_06,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Counter_01_07,sm_Counter_01_07,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Counter_01_10,sm_Counter_01_10,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Counter_01_11,sm_Counter_01_11,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Counter_01_12,sm_Counter_01_12,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Counter_01_13,sm_Counter_01_13,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Counter_01_14,sm_Counter_01_14,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Cutlery_01_01,sm_Cutlery_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Cutlery_01_02,sm_Cutlery_01_02,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Cutlery_01_03,sm_Cutlery_01_03,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Cutlery_01_04,sm_Cutlery_01_04,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Cutlery_01_05,sm_Cutlery_01_05,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_DishGlass_01_03,sm_DishGlass_01_03,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Dish_01_01,sm_Dish_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Dish_01_03,sm_Dish_01_03,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Dish_01_04,sm_Dish_01_04,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_DoorFrame_01_02,sm_DoorFrame_01_02,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_DoorFrame_01_03,sm_DoorFrame_01_03,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Door_01_01,sm_Door_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_FloorTiles_01_02,sm_FloorTiles_01_02,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_FloorTiles_01_04,sm_FloorTiles_01_04,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_FloorTiles_01_07,sm_FloorTiles_01_07,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_FloorTiles_01_10,sm_FloorTiles_01_10,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_FloorTiles_01_13,sm_FloorTiles_01_13,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_FloorTiles_01_15,sm_FloorTiles_01_15,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_FloorTiles_01_17,sm_FloorTiles_01_17,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_FloorTiles_01_21,sm_FloorTiles_01_21,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_FloorTiles_01_23,sm_FloorTiles_01_23,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_FloorWoodPlanks_01_01,sm_FloorWoodPlanks_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Flower_01_01,sm_Flower_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Flower_01_03,sm_Flower_01_03,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_JarCookies_01_01,sm_JarCookies_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Lounge_01_02,sm_Lounge_01_02,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Lounge_01_03,sm_Lounge_01_03,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Lounge_01_04,sm_Lounge_01_04,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Menu_01_01,sm_Menu_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_MouldingCrown_01_01,sm_MouldingCrown_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_MouldingCrown_01_02,sm_MouldingCrown_01_02,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_MouldingCrown_01_03,sm_MouldingCrown_01_03,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_MouldingCrown_01_04,sm_MouldingCrown_01_04,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_MouldingCrown_01_06,sm_MouldingCrown_01_06,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Napkin_01_01,sm_Napkin_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Napkin_01_02,sm_Napkin_01_02,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_PictureFrameMenu_01_01,sm_PictureFrameMenu_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_PictureFrameMenu_01_04,sm_PictureFrameMenu_01_04,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Pillar_02_03,sm_Pillar_02_03,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Pillar_03_02,sm_Pillar_03_02,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Plant_01_01,sm_Plant_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Plant_01_02,sm_Plant_01_02,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Slab_01_01,sm_Slab_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Slab_01_02,sm_Slab_01_02,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Slab_01_03,sm_Slab_01_03,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Slab_01_04,sm_Slab_01_04,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Slab_01_05,sm_Slab_01_05,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Slab_01_06,sm_Slab_01_06,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Spice_01_01,sm_Spice_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Table_01_01,sm_Table_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Table_01_02,sm_Table_01_02,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Tray_01_01,sm_Tray_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Trolley_01_01,sm_Trolley_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_WallFrame_01_02,sm_WallFrame_01_02,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_WallFrame_01_06,sm_WallFrame_01_06,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_WallFrame_01_07,sm_WallFrame_01_07,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_WallFrame_01_08,sm_WallFrame_01_08,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_WallOrnament_01_01,sm_WallOrnament_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Wall_01_01,sm_Wall_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Wall_01_02,sm_Wall_01_02,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Wall_01_04,sm_Wall_01_04,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Wall_01_05,sm_Wall_01_05,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Wall_01_06,sm_Wall_01_06,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Wall_01_07,sm_Wall_01_07,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Wall_01_08,sm_Wall_01_08,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Wall_01_09,sm_Wall_01_09,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Wall_01_11,sm_Wall_01_11,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Wall_01_12,sm_Wall_01_12,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Wall_01_14,sm_Wall_01_14,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_Wall_01_19,sm_Wall_01_19,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_WickerChair_01_01,sm_WickerChair_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_WickerChair_01_04,sm_WickerChair_01_04,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_WickerChair_01_05,sm_WickerChair_01_05,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_WickerHanger_01_01,sm_WickerHanger_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_WickerPlanter_01_01,sm_WickerPlanter_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_WickerSofa_01_01,sm_WickerSofa_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_WindowFrame_01_03,sm_WindowFrame_01_03,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_WindowFrame_01_04,sm_WindowFrame_01_04,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_WoodenBox_01_01,sm_WoodenBox_01_01,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_WoodenBox_01_02,sm_WoodenBox_01_02,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
sm_WoodenBox_01_03,sm_WoodenBox_01_03,1,0,0,,,Café de SF5GASP : posé à la place exacte du niveau
table_chambre,SM_TableSmall_NN_01a,1,90,0,1,,Petite table en bois (SF5GASP, OldWest)
SM_HER_A_E1a_Descente,SM_HER_A_E1a_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E1a_Facade,SM_HER_A_E1a_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E1a_Gouttiere,SM_HER_A_E1a_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E1a_Souche_D,SM_HER_A_E1a_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E1a_Souche_G,SM_HER_A_E1a_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E1a_Toit,SM_HER_A_E1a_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E1b_Descente,SM_HER_A_E1b_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E1b_Facade,SM_HER_A_E1b_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E1b_Gouttiere,SM_HER_A_E1b_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E1b_Lucarne,SM_HER_A_E1b_Lucarne,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E1b_Perron,SM_HER_A_E1b_Perron,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E1b_Souche_D,SM_HER_A_E1b_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E1b_Souche_G,SM_HER_A_E1b_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E1b_Toit,SM_HER_A_E1b_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E2a_Descente,SM_HER_A_E2a_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E2a_Facade,SM_HER_A_E2a_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E2a_Gouttiere,SM_HER_A_E2a_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E2a_Souche_D,SM_HER_A_E2a_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E2a_Souche_G,SM_HER_A_E2a_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E2a_Toit,SM_HER_A_E2a_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E2b_Descente,SM_HER_A_E2b_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E2b_Facade,SM_HER_A_E2b_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E2b_Gouttiere,SM_HER_A_E2b_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E2b_Lucarne,SM_HER_A_E2b_Lucarne,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E2b_Souche_D,SM_HER_A_E2b_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E2b_Souche_G,SM_HER_A_E2b_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E2b_Toit,SM_HER_A_E2b_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E2c_Descente,SM_HER_A_E2c_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E2c_Facade,SM_HER_A_E2c_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E2c_Gouttiere,SM_HER_A_E2c_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E2c_Lucarne,SM_HER_A_E2c_Lucarne,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E2c_Souche_D,SM_HER_A_E2c_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E2c_Souche_G,SM_HER_A_E2c_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_E2c_Toit,SM_HER_A_E2c_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_W1a_Descente,SM_HER_A_W1a_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_W1a_Facade,SM_HER_A_W1a_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_W1a_Gouttiere,SM_HER_A_W1a_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_W1a_Lucarne,SM_HER_A_W1a_Lucarne,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_W1a_Souche_D,SM_HER_A_W1a_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_W1a_Souche_G,SM_HER_A_W1a_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_W1a_Toit,SM_HER_A_W1a_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_W1b_Descente,SM_HER_A_W1b_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_W1b_Facade,SM_HER_A_W1b_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_W1b_Gouttiere,SM_HER_A_W1b_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_W1b_Souche_D,SM_HER_A_W1b_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_W1b_Souche_G,SM_HER_A_W1b_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_W1b_Toit,SM_HER_A_W1b_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_W2_Descente,SM_HER_A_W2_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_W2_Facade,SM_HER_A_W2_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_W2_Gouttiere,SM_HER_A_W2_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_W2_Lucarne,SM_HER_A_W2_Lucarne,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_W2_Perron,SM_HER_A_W2_Perron,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_W2_Souche_D,SM_HER_A_W2_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_W2_Souche_G,SM_HER_A_W2_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_A_W2_Toit,SM_HER_A_W2_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_Ancre,SM_HER_Ancre,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_Appui_Etage,SM_HER_Appui_Etage,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_Appui_RDC,SM_HER_Appui_RDC,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_ArretVolet,SM_HER_ArretVolet,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_Barreaux_RDC,SM_HER_Barreaux_RDC,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_BriseBise,SM_HER_BriseBise,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CI1a_Descente,SM_HER_C_CI1a_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CI1a_Facade,SM_HER_C_CI1a_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CI1a_Gouttiere,SM_HER_C_CI1a_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CI1a_Lucarne,SM_HER_C_CI1a_Lucarne,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CI1a_Souche_D,SM_HER_C_CI1a_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CI1a_Souche_G,SM_HER_C_CI1a_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CI1a_Toit,SM_HER_C_CI1a_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CI1b_Descente,SM_HER_C_CI1b_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CI1b_Facade,SM_HER_C_CI1b_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CI1b_Gouttiere,SM_HER_C_CI1b_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CI1b_Souche_D,SM_HER_C_CI1b_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CI1b_Souche_G,SM_HER_C_CI1b_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CI1b_Toit,SM_HER_C_CI1b_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CSa_Descente,SM_HER_C_CSa_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CSa_Facade,SM_HER_C_CSa_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CSa_Gouttiere,SM_HER_C_CSa_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CSa_Souche_D,SM_HER_C_CSa_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CSa_Souche_G,SM_HER_C_CSa_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CSa_Toit,SM_HER_C_CSa_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CW1a_Descente,SM_HER_C_CW1a_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CW1a_Facade,SM_HER_C_CW1a_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CW1a_Gouttiere,SM_HER_C_CW1a_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CW1a_Lucarne,SM_HER_C_CW1a_Lucarne,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CW1a_Souche_D,SM_HER_C_CW1a_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CW1a_Souche_G,SM_HER_C_CW1a_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CW1a_Toit,SM_HER_C_CW1a_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CW2a_Descente,SM_HER_C_CW2a_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CW2a_Facade,SM_HER_C_CW2a_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CW2a_Gouttiere,SM_HER_C_CW2a_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CW2a_Souche_D,SM_HER_C_CW2a_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CW2a_Souche_G,SM_HER_C_CW2a_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CW2a_Toit,SM_HER_C_CW2a_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CW2b_Descente,SM_HER_C_CW2b_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CW2b_Facade,SM_HER_C_CW2b_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CW2b_Gouttiere,SM_HER_C_CW2b_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CW2b_Lucarne,SM_HER_C_CW2b_Lucarne,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CW2b_Souche_D,SM_HER_C_CW2b_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CW2b_Souche_G,SM_HER_C_CW2b_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_CW2b_Toit,SM_HER_C_CW2b_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_PS2a_Descente,SM_HER_C_PS2a_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_PS2a_Facade,SM_HER_C_PS2a_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_PS2a_Gouttiere,SM_HER_C_PS2a_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_PS2a_Lucarne,SM_HER_C_PS2a_Lucarne,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_PS2a_Souche_D,SM_HER_C_PS2a_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_PS2a_Souche_G,SM_HER_C_PS2a_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_PS2a_Toit,SM_HER_C_PS2a_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_PS2b_Descente,SM_HER_C_PS2b_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_PS2b_Facade,SM_HER_C_PS2b_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_PS2b_Gouttiere,SM_HER_C_PS2b_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_PS2b_Souche_D,SM_HER_C_PS2b_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_PS2b_Souche_G,SM_HER_C_PS2b_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_C_PS2b_Toit,SM_HER_C_PS2b_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_Decal_DefenseAfficher,SM_HER_Decal_DefenseAfficher,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_Decrottoir,SM_HER_Decrottoir,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_FG_a_Descente,SM_HER_FG_a_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_FG_a_Facade,SM_HER_FG_a_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_FG_a_Gouttiere,SM_HER_FG_a_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_FG_a_Lucarne,SM_HER_FG_a_Lucarne,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_FG_a_Souche_D,SM_HER_FG_a_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_FG_a_Souche_G,SM_HER_FG_a_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_FG_a_Toit,SM_HER_FG_a_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_FG_b_Descente,SM_HER_FG_b_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_FG_b_Facade,SM_HER_FG_b_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_FG_b_Gouttiere,SM_HER_FG_b_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_FG_b_Perron,SM_HER_FG_b_Perron,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_FG_b_Souche_D,SM_HER_FG_b_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_FG_b_Souche_G,SM_HER_FG_b_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_FG_b_Toit,SM_HER_FG_b_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_Fenetre_RDC,SM_HER_Fenetre_RDC,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_GardeCorps,SM_HER_GardeCorps,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_Gargouille,SM_HER_Gargouille,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_J_J1_Descente,SM_HER_J_J1_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_J_J1_Facade,SM_HER_J_J1_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_J_J1_Gouttiere,SM_HER_J_J1_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_J_J1_Lucarne,SM_HER_J_J1_Lucarne,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_J_J1_Souche_D,SM_HER_J_J1_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_J_J1_Souche_G,SM_HER_J_J1_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_J_J1_Toit,SM_HER_J_J1_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_J_J2_Descente,SM_HER_J_J2_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_J_J2_Facade,SM_HER_J_J2_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_J_J2_Gouttiere,SM_HER_J_J2_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_J_J2_Lucarne,SM_HER_J_J2_Lucarne,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_J_J2_Souche_D,SM_HER_J_J2_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_J_J2_Souche_G,SM_HER_J_J2_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_J_J2_Toit,SM_HER_J_J2_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_E1_Descente,SM_HER_K_E1_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_E1_Facade,SM_HER_K_E1_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_E1_Gouttiere,SM_HER_K_E1_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_E1_Lucarne,SM_HER_K_E1_Lucarne,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_E1_Perron,SM_HER_K_E1_Perron,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_E1_Souche_D,SM_HER_K_E1_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_E1_Souche_G,SM_HER_K_E1_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_E1_Toit,SM_HER_K_E1_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_E2_Descente,SM_HER_K_E2_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_E2_Facade,SM_HER_K_E2_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_E2_Gouttiere,SM_HER_K_E2_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_E2_Souche_D,SM_HER_K_E2_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_E2_Souche_G,SM_HER_K_E2_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_E2_Toit,SM_HER_K_E2_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_E3_Descente,SM_HER_K_E3_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_E3_Facade,SM_HER_K_E3_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_E3_Gouttiere,SM_HER_K_E3_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_E3_Lucarne,SM_HER_K_E3_Lucarne,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_E3_Souche_D,SM_HER_K_E3_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_E3_Souche_G,SM_HER_K_E3_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_E3_Toit,SM_HER_K_E3_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_PC_Descente,SM_HER_K_PC_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_PC_Facade,SM_HER_K_PC_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_PC_Gouttiere,SM_HER_K_PC_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_PC_Souche_D,SM_HER_K_PC_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_PC_Souche_G,SM_HER_K_PC_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_PC_Toit,SM_HER_K_PC_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_S1_Descente,SM_HER_K_S1_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_S1_Facade,SM_HER_K_S1_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_S1_Gouttiere,SM_HER_K_S1_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_S1_Souche_D,SM_HER_K_S1_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_S1_Souche_G,SM_HER_K_S1_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_S1_Toit,SM_HER_K_S1_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_S2a_Descente,SM_HER_K_S2a_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_S2a_Facade,SM_HER_K_S2a_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_S2a_Gouttiere,SM_HER_K_S2a_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_S2a_Lucarne,SM_HER_K_S2a_Lucarne,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_S2a_Souche_D,SM_HER_K_S2a_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_S2a_Souche_G,SM_HER_K_S2a_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_S2a_Toit,SM_HER_K_S2a_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_S2b_Descente,SM_HER_K_S2b_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_S2b_Facade,SM_HER_K_S2b_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_S2b_Gouttiere,SM_HER_K_S2b_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_S2b_Souche_D,SM_HER_K_S2b_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_S2b_Souche_G,SM_HER_K_S2b_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_K_S2b_Toit,SM_HER_K_S2b_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_N1_Descente,SM_HER_NO_N1_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_N1_Facade,SM_HER_NO_N1_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_N1_Gouttiere,SM_HER_NO_N1_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_N1_Souche_D,SM_HER_NO_N1_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_N1_Souche_G,SM_HER_NO_N1_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_N1_Toit,SM_HER_NO_N1_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_N2_Descente,SM_HER_NO_N2_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_N2_Facade,SM_HER_NO_N2_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_N2_Gouttiere,SM_HER_NO_N2_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_N2_Souche_D,SM_HER_NO_N2_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_N2_Souche_G,SM_HER_NO_N2_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_N2_Toit,SM_HER_NO_N2_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_N3_Descente,SM_HER_NO_N3_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_N3_Facade,SM_HER_NO_N3_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_N3_Gouttiere,SM_HER_NO_N3_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_N3_Souche_D,SM_HER_NO_N3_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_N3_Souche_G,SM_HER_NO_N3_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_N3_Toit,SM_HER_NO_N3_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW1_Descente,SM_HER_NO_NW1_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW1_Facade,SM_HER_NO_NW1_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW1_Gouttiere,SM_HER_NO_NW1_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW1_Souche_D,SM_HER_NO_NW1_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW1_Souche_G,SM_HER_NO_NW1_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW1_Toit,SM_HER_NO_NW1_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW2_Descente,SM_HER_NO_NW2_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW2_Facade,SM_HER_NO_NW2_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW2_Gouttiere,SM_HER_NO_NW2_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW2_Lucarne,SM_HER_NO_NW2_Lucarne,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW2_Souche_D,SM_HER_NO_NW2_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW2_Souche_G,SM_HER_NO_NW2_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW2_Toit,SM_HER_NO_NW2_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW3_Descente,SM_HER_NO_NW3_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW3_Facade,SM_HER_NO_NW3_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW3_Gouttiere,SM_HER_NO_NW3_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW3_Lucarne,SM_HER_NO_NW3_Lucarne,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW3_Perron,SM_HER_NO_NW3_Perron,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW3_Souche_D,SM_HER_NO_NW3_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW3_Souche_G,SM_HER_NO_NW3_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW3_Toit,SM_HER_NO_NW3_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW4_Descente,SM_HER_NO_NW4_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW4_Facade,SM_HER_NO_NW4_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW4_Gouttiere,SM_HER_NO_NW4_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW4_Souche_D,SM_HER_NO_NW4_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW4_Souche_G,SM_HER_NO_NW4_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_NW4_Toit,SM_HER_NO_NW4_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W1a_Descente,SM_HER_NO_W1a_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W1a_Facade,SM_HER_NO_W1a_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W1a_Gouttiere,SM_HER_NO_W1a_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W1a_Lucarne,SM_HER_NO_W1a_Lucarne,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W1a_Souche_D,SM_HER_NO_W1a_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W1a_Souche_G,SM_HER_NO_W1a_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W1a_Toit,SM_HER_NO_W1a_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W1b_Descente,SM_HER_NO_W1b_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W1b_Facade,SM_HER_NO_W1b_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W1b_Gouttiere,SM_HER_NO_W1b_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W1b_Souche_D,SM_HER_NO_W1b_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W1b_Souche_G,SM_HER_NO_W1b_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W1b_Toit,SM_HER_NO_W1b_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W2a_Descente,SM_HER_NO_W2a_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W2a_Facade,SM_HER_NO_W2a_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W2a_Gouttiere,SM_HER_NO_W2a_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W2a_Souche_D,SM_HER_NO_W2a_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W2a_Souche_G,SM_HER_NO_W2a_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W2a_Toit,SM_HER_NO_W2a_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W2c_Descente,SM_HER_NO_W2c_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W2c_Facade,SM_HER_NO_W2c_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W2c_Gouttiere,SM_HER_NO_W2c_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W2c_Souche_D,SM_HER_NO_W2c_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W2c_Souche_G,SM_HER_NO_W2c_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_NO_W2c_Toit,SM_HER_NO_W2c_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_PS_a_Descente,SM_HER_PS_a_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_PS_a_Facade,SM_HER_PS_a_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_PS_a_Gouttiere,SM_HER_PS_a_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_PS_a_Lucarne,SM_HER_PS_a_Lucarne,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_PS_a_Souche_D,SM_HER_PS_a_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_PS_a_Souche_G,SM_HER_PS_a_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_PS_a_Toit,SM_HER_PS_a_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_PS_b_Descente,SM_HER_PS_b_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_PS_b_Facade,SM_HER_PS_b_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_PS_b_Gouttiere,SM_HER_PS_b_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_PS_b_Souche_D,SM_HER_PS_b_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_PS_b_Souche_G,SM_HER_PS_b_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_PS_b_Toit,SM_HER_PS_b_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_PS_c_Descente,SM_HER_PS_c_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_PS_c_Facade,SM_HER_PS_c_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_PS_c_Gouttiere,SM_HER_PS_c_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_PS_c_Lucarne,SM_HER_PS_c_Lucarne,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_PS_c_Perron,SM_HER_PS_c_Perron,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_PS_c_Souche_D,SM_HER_PS_c_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_PS_c_Souche_G,SM_HER_PS_c_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_PS_c_Toit,SM_HER_PS_c_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_Persienne_Etage_D,SM_HER_Persienne_Etage_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_Persienne_Etage_G,SM_HER_Persienne_Etage_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_Plaque_Numero,SM_HER_Plaque_Numero,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_Porte_Cadre,SM_HER_Porte_Cadre,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_E1_Descente,SM_HER_S_E1_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_E1_Facade,SM_HER_S_E1_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_E1_Gouttiere,SM_HER_S_E1_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_E1_Souche_D,SM_HER_S_E1_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_E1_Souche_G,SM_HER_S_E1_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_E1_Toit,SM_HER_S_E1_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_E2_Descente,SM_HER_S_E2_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_E2_Facade,SM_HER_S_E2_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_E2_Gouttiere,SM_HER_S_E2_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_E2_Souche_D,SM_HER_S_E2_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_E2_Souche_G,SM_HER_S_E2_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_E2_Toit,SM_HER_S_E2_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_N_Descente,SM_HER_S_N_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_N_Facade,SM_HER_S_N_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_N_Gouttiere,SM_HER_S_N_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_N_Souche_D,SM_HER_S_N_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_N_Souche_G,SM_HER_S_N_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_N_Toit,SM_HER_S_N_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_S_Descente,SM_HER_S_S_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_S_Facade,SM_HER_S_S_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_S_Gouttiere,SM_HER_S_S_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_S_Souche_D,SM_HER_S_S_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_S_Souche_G,SM_HER_S_S_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_S_Toit,SM_HER_S_S_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_W1_Descente,SM_HER_S_W1_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_W1_Facade,SM_HER_S_W1_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_W1_Gouttiere,SM_HER_S_W1_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_W1_Souche_D,SM_HER_S_W1_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_W1_Souche_G,SM_HER_S_W1_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_W1_Toit,SM_HER_S_W1_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_W2_Descente,SM_HER_S_W2_Descente,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_W2_Facade,SM_HER_S_W2_Facade,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_W2_Gouttiere,SM_HER_S_W2_Gouttiere,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_W2_Souche_D,SM_HER_S_W2_Souche_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_W2_Souche_G,SM_HER_S_W2_Souche_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_S_W2_Toit,SM_HER_S_W2_Toit,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_Sonnette,SM_HER_Sonnette,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_Soupirail,SM_HER_Soupirail,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_TrappeCave,SM_HER_TrappeCave,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_Volet_RDC_D,SM_HER_Volet_RDC_D,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
SM_HER_Volet_RDC_G,SM_HER_Volet_RDC_G,1,0,0,,,Élément Hero de Montmartre (SF5GASP) posé à sa place
`,K=`Name,Texte
titre,Sabotage
sous_titre,"Prototype de la slice 1939, 1941, 1942"
commencer,Commencer
touche,E
continuer,continuer
verbe_fondu,continuer
verbe_lire,lire
verbe_parler,parler
verbe_aller,y aller
verbe_servir,servir
verbe_balayer,balayer
verbe_cacher,cacher
verbe_recuperer,prendre
verbe_controle,avancer
verbe_photo,regarder
verbe_voixoff,continuer
phase_reveil,Réveil
phase_trajet,Trajet
phase_journee,Journée
phase_retour,Retour
phase_fin,Fin
jour_1939,Été 1939
jour_1941,21 août 1941
jour_1941b,22 août 1941
jour_1942,8 juin 1942
jour_fin,Fin
fin,Fin de la slice.
recommencer,Recommencer
aide_choix,Flèches haut et bas pour choisir
porte,Sur elle
porte_arme,l’arme d’Émile
porte_papiers,l’enveloppe des Blum
aide_souris,"Clique dans l’image pour regarder. ZQSD ou WASD pour marcher, Maj pour presser le pas, Échap pour libérer la souris."
mode_texte,Version texte
mode_3d,Version 3D
chargement,Chargement
geste_servir,s’affairer à la table
geste_balayer,balayer
on_te_regarde,On te regarde. Occupe-toi les mains.
aide_ecoute,"Reste occupée près de la table pour entendre. Si tu restes plantée, ils se taisent."
on_te_voit,On te voit.
personne,Personne ne regarde.
memoire_titre,Mémoire de Suzanne
memoire_maintenant,Ce que j’avais à faire
memoire_enjeu,Ce jour-là
memoire_adresses,Où aller
memoire_bribes,Ce que j’avais entendu
memoire_rien,Rien encore.
memoire_reprendre,Clique pour reprendre. Tab ouvre ou ferme la mémoire.
debug_titre,Debug (F2)
debug_etapes,Aller à une étape
debug_flags,Flags
debug_rumeurs,Rumeurs actives
debug_recommencer,Recommencer la slice
verbe_lire_affiche,lire l’affiche
lecteur_provisoire,fac-similé provisoire
lecteur_fermer,refermer
etoile_inscription,Juif
son_couper,Couper le son (touche M)
son_remettre,Remettre le son (touche M)
pas_encore,D’abord :
verbe_saluer,saluer
proto_court,Prototype en cours de création
proto_avertissement,"Ce n’est pas le jeu final : c’est un prototype en cours de création. Décors provisoires, voix et sons incomplets, bugs possibles."
chargement,Chargement du quartier
chargement_pret,Cliquer pour entrer
`,y={etapes:N,dialogues:T,rumeurs:I,memoire:D,flags:W,lieux:L,personnages:x,presences:j,portes:q,decor:J,archives:B,jours:k,devantures:U,immeubles:w,immeublesModeles:z,props:V,textes:K};function C(n,e){return n.trim()?n.split("&").every(_=>{const a=_.trim();if(a.startsWith("etape:"))return e.etapeFaite(a.slice(6));if(a.startsWith("entendu:"))return e.aEntendu(a.slice(8));const r=a.match(/^([\w]+)\s*(>=|<=|!=|=)\s*(.+)$/);if(!r)throw new Error(`Condition illisible : "${a}"`);const[,t,o,s]=r,i=e.valeur(t);return o==="="?String(i)===s:o==="!="?String(i)!==s:o===">="?Number(i)>=Number(s):Number(i)<=Number(s)}):!0}function b(n,e){if(n.trim())for(const _ of n.split("|")){const a=_.trim().match(/^(\w+)\s*(=|\+|-)\s*(-?\d+)$/);if(!a)throw new Error(`Effet illisible : "${_}"`);const[,r,t,o]=a;if(!(r in e))throw new Error(`Flag inconnu dans un effet : "${r}"`);e[r]=t==="="?Number(o):e[r]+(t==="+"?1:-1)*Number(o)}}class Q{constructor(e){p(this,"flags",{});p(this,"mode","texte");p(this,"faites",new Set);p(this,"entendu",[]);p(this,"index",-1);p(this,"scene",null);p(this,"enCours",!1);this.d=e,this.recommencer()}recommencer(){this.flags=Object.fromEntries(this.d.flags.map(e=>[e.Name,e.Defaut])),this.faites.clear(),this.entendu=[],this.index=-1,this.scene=null,this.enCours=!1,this.etapeSuivante()}valeur(e){var _;if(e==="rumeurs")return this.rumeursActives().reduce((a,r)=>a+r.Poids,0);if(e==="jour")return((_=this.etape)==null?void 0:_.Jour)??"fin";if(e==="mode")return this.mode;if(e in this.flags)return this.flags[e];throw new Error(`Variable inconnue dans une condition : "${e}"`)}etapeFaite(e){return this.faites.has(e)}aEntendu(e){return this.entendu.includes(e)}rumeursActives(){var a;const e=["1939","1941","1941b","1942","fin"],_=e.indexOf(((a=this.etape)==null?void 0:a.Jour)??"fin");return this.d.rumeurs.filter(r=>e.indexOf(r.Jour)<=_&&C(r.Declencheur,this))}get etape(){return this.d.etapes[this.index]}vue(){const e=this.etape;if(!e)return{genre:"fin"};if(!this.enCours)return{genre:"etape",etape:e};const _=this.scene;return _.file.length?{genre:"replique",etape:e,..._.file[0]}:{genre:"choix",etape:e,choix:_.choix}}agir(e){const _=this.etape;if(!_)return;if(!this.enCours)return this.enCours=!0,this.scene=this.aUneScene(_.Cible)?this.ouvrirNoeud(_.Cible,this.premierNoeud(_.Cible)):null,this.scene?this.avancerSiVide():this.terminerEtape();const a=this.scene;if(a.file.length){const{replique:t}=a.file.shift();return b(t.Effet,this.flags),t.Type==="ecoute"&&this.entendu.push(t.Name),this.avancerSiVide()}const r=a.choix[e??-1];r&&(b(r.Effet,this.flags),this.allerAuNoeud(a.scene,r.Suivant))}interrompreEcoute(){const e=this.scene;!this.enCours||!e||!e.file.length||e.file[0].replique.Type!=="ecoute"||(e.file=e.file.filter(_=>_.replique.Type!=="ecoute"),"surprises_ecoute"in this.flags&&this.flags.surprises_ecoute++,this.avancerSiVide())}allerA(e){const _=this.d.etapes.findIndex(a=>a.Name===e);if(_<0)throw new Error(`Étape inconnue : ${e}`);this.faites=new Set(this.d.etapes.slice(0,_).map(a=>a.Name)),this.index=_,this.scene=null,this.enCours=!1}aUneScene(e){return!!e&&this.d.dialogues.some(_=>_.Scene===e)}premierNoeud(e){return this.d.dialogues.find(_=>_.Scene===e).Noeud}ouvrirNoeud(e,_){const a=this.d.dialogues.filter(o=>o.Scene===e&&o.Noeud===_&&C(o.Condition,this)),r=[];let t="";for(const o of a)if(o.Type!=="choix"){if(o.Type==="rumeurs"){for(const s of this.rumeursActives())r.push({replique:{...o,Type:"replique",Name:`${o.Name}:${s.Name}`},texte:o.Locuteur==="gardienne"?s.TexteGardienne:s.TexteTable});continue}r.push({replique:o,texte:o.Texte}),t=o.Suivant}return{scene:e,file:r,choix:a.filter(o=>o.Type==="choix"),suivant:t}}allerAuNoeud(e,_){if(!_)return this.terminerEtape();this.scene=this.ouvrirNoeud(e,_),this.avancerSiVide()}avancerSiVide(){const e=this.scene;e.file.length||(e.choix=e.choix.filter(_=>C(_.Condition,this)),!e.choix.length&&this.allerAuNoeud(e.scene,e.suivant))}terminerEtape(){const e=this.etape;b(e.Effet,this.flags),this.faites.add(e.Name),this.scene=null,this.enCours=!1,this.etapeSuivante()}etapeSuivante(){do this.index++;while(this.etape&&!C(this.etape.Condition,this));this.etape&&!this.etape.Objectif&&this.agir()}}const A=new Q(O(y)),P=document.getElementById("app"),F=window;F.jeu=A;async function Y(){if(location.hash==="#texte"){const{monterInterfaceTexte:n}=await H(async()=>{const{monterInterfaceTexte:e}=await import("./texte-BFx9ncbX.js");return{monterInterfaceTexte:e}},__vite__mapDeps([0,1,2]),import.meta.url);n(P,A)}else{A.mode="3d";const{ecranChargement:n}=await H(async()=>{const{ecranChargement:a}=await import("./chargement-LqOcRFg4.js");return{ecranChargement:a}},__vite__mapDeps([3,4,5]),import.meta.url),e=n(document.body,A),{lancerPartie3d:_}=await H(async()=>{const{lancerPartie3d:a}=await import("./partie3d-CqSK9Apr.js");return{lancerPartie3d:a}},__vite__mapDeps([6,4,1,7]),import.meta.url);F.partie=await _(P,A),e.partieMontee()}}window.addEventListener("hashchange",()=>location.reload());Y();export{C as e};
