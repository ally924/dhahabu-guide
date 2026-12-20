/* Interface text in all guide languages.
   Guest content (rules, contacts, bios…) is NOT here – it is saved with the content.
   English is the source. All other languages were machine translated and are
   marked "Needs review" until a native speaker checks them (see REVIEW below). */

export const LANGS = [
  { code: 'en', name: 'English' },
  { code: 'sw', name: 'Kiswahili' },
  { code: 'it', name: 'Italiano' },
  { code: 'de', name: 'Deutsch' },
  { code: 'nl', name: 'Nederlands' },
  { code: 'ar', name: 'العربية', rtl: true },
  { code: 'da', name: 'Dansk' },
  { code: 'fr', name: 'Français' },
];

// Review status of interface translations. Change to 'reviewed' once checked.
export const REVIEW = { en: 'reviewed', sw: 'needs-review', it: 'needs-review', de: 'needs-review',
  nl: 'needs-review', ar: 'needs-review', da: 'needs-review', fr: 'needs-review' };

// Columns: en, sw, it, de, nl, ar, da, fr
const T = {
  // Page names
  welcome:     ['Welcome', 'Karibu', 'Benvenuti', 'Willkommen', 'Welkom', 'مرحباً', 'Velkommen', 'Bienvenue'],
  hosts:       ['Meet Your Team', 'Kutana na timu yako', 'Il vostro team', 'Ihr Team', 'Uw team', 'تعرّف على فريقك', 'Mød jeres team', 'Votre équipe'],
  rules:       ['House Rules', 'Sheria za Nyumba', 'Regole della casa', 'Hausregeln', 'Huisregels', 'قواعد المنزل', 'Husregler', 'Règles de la maison'],
  wifi:        ['Wi-Fi', 'Wi-Fi', 'Wi-Fi', 'WLAN', 'Wifi', 'واي فاي', 'Wi-Fi', 'Wi-Fi'],
  checkin:     ['Check-In', 'Kuingia', 'Check-in', 'Check-in', 'Inchecken', 'تسجيل الوصول', 'Indtjekning', 'Arrivée'],
  contacts:    ['Contacts', 'Mawasiliano', 'Contatti', 'Kontakte', 'Contacten', 'جهات الاتصال', 'Kontakter', 'Contacts'],
  see:         ['Things to See', 'Vivutio', 'Cosa vedere', 'Sehenswürdigkeiten', 'Bezienswaardigheden', 'أماكن للزيارة', 'Seværdigheder', 'À voir'],
  restaurants: ['Places to Eat', 'Mahali pa kula', 'Dove mangiare', 'Essen gehen', 'Uit eten', 'أماكن للأكل', 'Spisesteder', 'Où manger'],
  groceries:   ['Groceries', 'Maduka ya vyakula', 'Alimentari', 'Lebensmittel', 'Boodschappen', 'البقالة', 'Dagligvarer', 'Courses'],
  services:    ['Extra Services', 'Huduma za ziada', 'Servizi extra', 'Zusatzleistungen', 'Extra diensten', 'خدمات إضافية', 'Ekstra ydelser', 'Services en plus'],
  location:    ['Location', 'Mahali', 'Posizione', 'Lage', 'Locatie', 'الموقع', 'Beliggenhed', 'Emplacement'],
  payment:     ['Payment', 'Malipo', 'Pagamento', 'Zahlung', 'Betaling', 'الدفع', 'Betaling', 'Paiement'],
  checkout:    ['Check-Out', 'Kuondoka', 'Check-out', 'Check-out', 'Uitchecken', 'تسجيل المغادرة', 'Udtjekning', 'Départ'],
  thanks:      ['Thank You', 'Asante', 'Grazie', 'Danke', 'Bedankt', 'شكراً', 'Tak', 'Merci'],

  // Welcome hero ({name} and {host} are never translated)
  karibu:      ['Karibu', 'Karibu', 'Karibu', 'Karibu', 'Karibu', 'Karibu', 'Karibu', 'Karibu'],
  welcomeTo:   ['Welcome to {name}', 'Karibu {name}', 'Benvenuti a {name}', 'Willkommen in {name}', 'Welkom in {name}', 'مرحباً بكم في {name}', 'Velkommen til {name}', 'Bienvenue à {name}'],
  hostedBy:    ['hosted by {host}', 'wenyeji wako ni {host}', 'ospitati da {host}', 'Ihre Gastgeber: {host}', 'uw gastheren: {host}', 'باستضافة {host}', 'jeres værter er {host}', 'vos hôtes : {host}'],
  yourGuide:   ['Your {name} guide', 'Mwongozo wako wa {name}', 'La vostra guida di {name}', 'Ihr Gästehandbuch für {name}', 'Uw gids voor {name}', 'دليلك إلى {name}', 'Jeres guide til {name}', 'Votre guide de {name}'],
  hostSignIn:  ['Host sign in', 'Mwenyeji aingie', 'Accesso host', 'Anmeldung Gastgeber', 'Inloggen host', 'دخول المضيف', 'Værtslogin', 'Connexion hôte'],

  // Navigation and buttons
  chooseLanguage: ['Choose your language', 'Chagua lugha yako', 'Scegli la tua lingua', 'Wählen Sie Ihre Sprache', 'Kies uw taal', 'اختر لغتك', 'Vælg dit sprog', 'Choisissez votre langue'],
  language:    ['Language', 'Lugha', 'Lingua', 'Sprache', 'Taal', 'اللغة', 'Sprog', 'Langue'],
  back:        ['Back', 'Nyuma', 'Indietro', 'Zurück', 'Terug', 'رجوع', 'Tilbage', 'Retour'],
  menu:        ['Menu', 'Menyu', 'Menu', 'Menü', 'Menu', 'القائمة', 'Menu', 'Menu'],
  help:        ['Help', 'Msaada', 'Aiuto', 'Hilfe', 'Hulp', 'مساعدة', 'Hjælp', 'Aide'],
  next:        ['Next', 'Mbele', 'Avanti', 'Weiter', 'Volgende', 'التالي', 'Næste', 'Suivant'],
  close:       ['Close', 'Funga', 'Chiudi', 'Schließen', 'Sluiten', 'إغلاق', 'Luk', 'Fermer'],
  menuTitle:   ['Guide menu', 'Menyu ya mwongozo', 'Menu della guida', 'Inhalt', 'Inhoud', 'قائمة الدليل', 'Indhold', 'Menu du guide'],
  chatWithHost:['Chat with the Host', 'Ongea na mwenyeji', "Scrivi all'host", 'Mit dem Gastgeber chatten', 'Chat met de gastheer', 'تحدث مع المضيف', 'Chat med værten', "Écrire à l'hôte"],
  call:        ['Call', 'Piga simu', 'Chiama', 'Anrufen', 'Bellen', 'اتصال', 'Ring', 'Appeler'],
  whatsapp:    ['WhatsApp', 'WhatsApp', 'WhatsApp', 'WhatsApp', 'WhatsApp', 'واتساب', 'WhatsApp', 'WhatsApp'],
  openMap:     ['Open map', 'Fungua ramani', 'Apri mappa', 'Karte öffnen', 'Kaart openen', 'افتح الخريطة', 'Åbn kort', 'Ouvrir la carte'],

  // Page text
  usefulContacts: ['Useful contacts', 'Mawasiliano muhimu', 'Contatti utili', 'Nützliche Kontakte', 'Nuttige contacten', 'جهات اتصال مفيدة', 'Nyttige kontakter', 'Contacts utiles'],
  emergency:   ['Emergency contacts', 'Mawasiliano ya dharura', 'Contatti di emergenza', 'Notfallkontakte', 'Noodcontacten', 'جهات اتصال الطوارئ', 'Nødkontakter', "Contacts d'urgence"],
  emergencyNote: ['In an emergency, call these numbers first.', 'Wakati wa dharura, piga nambari hizi kwanza.', 'In caso di emergenza, chiamate prima questi numeri.', 'Rufen Sie im Notfall zuerst diese Nummern an.', 'Bel in noodgevallen eerst deze nummers.', 'في حالة الطوارئ، اتصل بهذه الأرقام أولاً.', 'Ring først til disse numre i en nødsituation.', "En cas d'urgence, appelez d'abord ces numéros."],
  emptyList:   ['Details will be added soon.', 'Maelezo yataongezwa hivi karibuni.', 'I dettagli saranno aggiunti a breve.', 'Details folgen in Kürze.', 'Details volgen binnenkort.', 'ستتم إضافة التفاصيل قريباً.', 'Detaljer tilføjes snart.', 'Les détails seront ajoutés bientôt.'],
  comingSoon:  ['This page is being prepared.', 'Ukurasa huu unaandaliwa.', 'Questa pagina è in preparazione.', 'Diese Seite wird gerade vorbereitet.', 'Deze pagina wordt voorbereid.', 'يتم إعداد هذه الصفحة.', 'Denne side er under forberedelse.', 'Cette page est en préparation.'],
  photoMissing:['Photo coming soon', 'Picha itaongezwa', 'Foto in arrivo', 'Foto folgt', 'Foto volgt', 'الصورة قريباً', 'Foto kommer snart', 'Photo à venir'],
  photoOf:     ['Photo of {name}', 'Picha ya {name}', 'Foto di {name}', 'Foto von {name}', 'Foto van {name}', 'صورة {name}', 'Foto af {name}', 'Photo de {name}'],
  yourHost:    ['Your host', 'Mwenyeji wako', 'Il vostro host', 'Ihr Gastgeber', 'Uw gastheer', 'مضيفك', 'Jeres vært', 'Votre hôte'],
  loadError:   ['The guide could not be loaded. Please check your connection and try again.', 'Mwongozo haukuweza kupakiwa. Tafadhali angalia mtandao wako ujaribu tena.', 'Impossibile caricare la guida. Controllate la connessione e riprovate.', 'Das Handbuch konnte nicht geladen werden. Bitte prüfen Sie Ihre Verbindung und versuchen Sie es erneut.', 'De gids kon niet worden geladen. Controleer uw verbinding en probeer het opnieuw.', 'تعذّر تحميل الدليل. يرجى التحقق من الاتصال والمحاولة مرة أخرى.', 'Guiden kunne ikke indlæses. Tjek din forbindelse, og prøv igen.', "Le guide n'a pas pu être chargé. Vérifiez votre connexion et réessayez."],
  // House Rules, times and draft preview
  keyRules:    ['Key Rules', 'Sheria muhimu', 'Regole principali', 'Die wichtigsten Regeln', 'Belangrijkste regels', 'القواعد الأساسية', 'Vigtigste regler', 'Règles essentielles'],
  checkInTime: ['Check-in time: {time}', 'Muda wa kuingia: {time}', 'Orario di check-in: {time}', 'Check-in-Zeit: {time}', 'Inchecktijd: {time}', 'وقت تسجيل الوصول: {time}', 'Indtjekningstid: {time}', "Heure d'arrivée : {time}"],
  checkOutTime:['Check-out time: {time}', 'Muda wa kuondoka: {time}', 'Orario di check-out: {time}', 'Check-out-Zeit: {time}', 'Uitchecktijd: {time}', 'وقت تسجيل المغادرة: {time}', 'Udtjekningstid: {time}', 'Heure de départ : {time}'],
  draftPreview:['Draft preview – not published', 'Rasimu – haijachapishwa', 'Bozza – non pubblicata', 'Entwurf – nicht veröffentlicht', 'Concept – niet gepubliceerd', 'مسودة – غير منشورة', 'Kladde – ikke offentliggjort', 'Brouillon – non publié'],
  confirmNotes:['{n} note(s) to confirm before publishing', 'Maelezo {n} ya kuthibitisha kabla ya kuchapisha', '{n} nota/e da confermare prima della pubblicazione', '{n} Hinweis(e) vor der Veröffentlichung zu bestätigen', '{n} notitie(s) te bevestigen vóór publicatie', '{n} ملاحظة يجب تأكيدها قبل النشر', '{n} note(r) skal bekræftes før offentliggørelse', '{n} note(s) à confirmer avant publication'],
  needsReview: ['Translation needs review', 'Tafsiri inahitaji kukaguliwa', 'Traduzione da rivedere', 'Übersetzung muss geprüft werden', 'Vertaling moet worden nagekeken', 'الترجمة تحتاج إلى مراجعة', 'Oversættelsen skal gennemgås', 'Traduction à vérifier'],
  // Groceries
  shopOnline:  ['Shop online', 'Nunua mtandaoni', 'Acquista online', 'Online einkaufen', 'Online winkelen', 'تسوّق عبر الإنترنت', 'Køb online', 'Acheter en ligne'],
  sendList:    ['Send shopping list', 'Tuma orodha ya ununuzi', 'Invia la lista della spesa', 'Einkaufsliste senden', 'Boodschappenlijst sturen', 'أرسل قائمة التسوق', 'Send indkøbsliste', 'Envoyer la liste de courses'],
  askHost:     ['Ask your host', 'Muulize mwenyeji wako', "Chiedi all'host", 'Gastgeber fragen', 'Vraag uw gastheer', 'اسأل مضيفك', 'Spørg værten', 'Demander à votre hôte'],
  riderContact:['Rider contact', 'Mawasiliano ya mwendesha bodaboda', 'Contatto del fattorino', 'Kurier-Kontakt', 'Contact bezorger', 'جهة اتصال عامل التوصيل', 'Kontakt til bud', 'Contact du livreur'],
  // Thank You page
  leaveReview: ['Leave a review', 'Acha maoni', 'Lascia una recensione', 'Bewertung abgeben', 'Laat een review achter', 'اترك تقييماً', 'Skriv en anmeldelse', 'Laisser un avis'],
  sendRecommendation: ['Send recommendation', 'Tuma pendekezo', 'Invia suggerimento', 'Empfehlung senden', 'Aanbeveling sturen', 'أرسل التوصية', 'Send anbefaling', 'Envoyer la recommandation'],
  keepUpdated: ['Keep me updated', 'Nijulishe', 'Tenetemi aggiornato', 'Auf dem Laufenden halten', 'Houd me op de hoogte', 'أبقني على اطلاع', 'Hold mig opdateret', 'Tenez-moi informé'],
  fRecommendation: ['Your recommendation', 'Pendekezo lako', 'Il vostro suggerimento', 'Ihre Empfehlung', 'Uw aanbeveling', 'توصيتك', 'Din anbefaling', 'Votre recommandation'],
  fNameOptional: ['Your name (optional)', 'Jina lako (si lazima)', 'Il vostro nome (facoltativo)', 'Ihr Name (optional)', 'Uw naam (optioneel)', 'اسمك (اختياري)', 'Dit navn (valgfrit)', 'Votre nom (facultatif)'],
  fName:       ['Your name', 'Jina lako', 'Il vostro nome', 'Ihr Name', 'Uw naam', 'اسمك', 'Dit navn', 'Votre nom'],
  fMethod:     ['Preferred contact method', 'Njia unayopendelea ya mawasiliano', 'Metodo di contatto preferito', 'Bevorzugter Kontaktweg', 'Voorkeur voor contact', 'طريقة التواصل المفضلة', 'Foretrukken kontaktmetode', 'Moyen de contact préféré'],
  fEmail:      ['Email', 'Barua pepe', 'Email', 'E-Mail', 'E-mail', 'البريد الإلكتروني', 'E-mail', 'E-mail'],
  fEmailAddr:  ['Email address', 'Anwani ya barua pepe', 'Indirizzo email', 'E-Mail-Adresse', 'E-mailadres', 'عنوان البريد الإلكتروني', 'E-mailadresse', 'Adresse e-mail'],
  fWaNumber:   ['WhatsApp number (with country code)', 'Nambari ya WhatsApp (pamoja na msimbo wa nchi)', 'Numero WhatsApp (con prefisso)', 'WhatsApp-Nummer (mit Ländervorwahl)', 'WhatsApp-nummer (met landcode)', 'رقم واتساب (مع رمز الدولة)', 'WhatsApp-nummer (med landekode)', 'Numéro WhatsApp (avec indicatif)'],
  charsLeft:   ['{n} characters left', 'Herufi {n} zimebaki', '{n} caratteri rimanenti', 'Noch {n} Zeichen', 'Nog {n} tekens', 'متبقٍ {n} حرف', '{n} tegn tilbage', '{n} caractères restants'],
  errRequired: ['Please fill this in.', 'Tafadhali jaza hapa.', 'Compilate questo campo.', 'Bitte ausfüllen.', 'Vul dit in.', 'يرجى ملء هذا الحقل.', 'Udfyld venligst.', 'Veuillez remplir ce champ.'],
  errEmail:    ['Please enter a valid email address.', 'Tafadhali weka anwani sahihi ya barua pepe.', 'Inserite un indirizzo email valido.', 'Bitte geben Sie eine gültige E-Mail-Adresse ein.', 'Vul een geldig e-mailadres in.', 'يرجى إدخال بريد إلكتروني صالح.', 'Indtast en gyldig e-mailadresse.', 'Veuillez saisir une adresse e-mail valide.'],
  errPhone:    ['Please enter a valid WhatsApp number with the country code.', 'Tafadhali weka nambari sahihi ya WhatsApp pamoja na msimbo wa nchi.', 'Inserite un numero WhatsApp valido con il prefisso internazionale.', 'Bitte geben Sie eine gültige WhatsApp-Nummer mit Ländervorwahl ein.', 'Vul een geldig WhatsApp-nummer met landcode in.', 'يرجى إدخال رقم واتساب صالح مع رمز الدولة.', 'Indtast et gyldigt WhatsApp-nummer med landekode.', "Veuillez saisir un numéro WhatsApp valide avec l'indicatif du pays."],
  errConsent:  ['Please tick the box to agree.', 'Tafadhali weka alama kwenye kisanduku kukubali.', 'Spuntate la casella per accettare.', 'Bitte setzen Sie das Häkchen, um zuzustimmen.', 'Vink het vakje aan om akkoord te gaan.', 'يرجى وضع علامة في المربع للموافقة.', 'Sæt kryds i feltet for at acceptere.', 'Veuillez cocher la case pour accepter.'],
  waOpened:    ['WhatsApp is opening with your message. Tap send to share it with your host.', 'WhatsApp inafunguka na ujumbe wako. Bonyeza tuma kumtumia mwenyeji wako.', "WhatsApp si sta aprendo con il vostro messaggio. Toccate invia per condividerlo con l'host.", 'WhatsApp öffnet sich mit Ihrer Nachricht. Tippen Sie auf Senden, um sie Ihrem Gastgeber zu schicken.', 'WhatsApp opent met uw bericht. Tik op verzenden om het met uw gastheer te delen.', 'يتم فتح واتساب برسالتك. اضغط إرسال لمشاركتها مع مضيفك.', 'WhatsApp åbner med din besked. Tryk send for at dele den med din vært.', "WhatsApp s'ouvre avec votre message. Appuyez sur envoyer pour le partager avec votre hôte."],
  // Card buttons
  visitWebsite:['Visit website', 'Tembelea tovuti', 'Visita il sito', 'Website besuchen', 'Website bezoeken', 'زيارة الموقع', 'Besøg hjemmesiden', 'Visiter le site'],
  messageName: ['Message {name}', 'Mtumie {name} ujumbe', 'Scrivi a {name}', '{name} schreiben', 'Stuur {name} een bericht', 'راسل {name}', 'Skriv til {name}', 'Écrire à {name}'],
  // Welcome strip and notices
  yourStay:    ['Your stay', 'Kukaa kwako', 'Il vostro soggiorno', 'Ihr Aufenthalt', 'Uw verblijf', 'إقامتك', 'Jeres ophold', 'Votre séjour'],
  offlineNote: ['You are offline. The guide still works.', 'Huna mtandao. Mwongozo bado unafanya kazi.', 'Siete offline. La guida funziona comunque.', 'Sie sind offline. Das Handbuch funktioniert trotzdem.', 'U bent offline. De gids werkt nog steeds.', 'أنت غير متصل. لا يزال الدليل يعمل.', 'I er offline. Guiden virker stadig.', 'Vous êtes hors ligne. Le guide fonctionne toujours.'],
  onlineNote:  ['Back online', 'Mtandao umerudi', 'Di nuovo online', 'Wieder online', 'Weer online', 'عاد الاتصال', 'Online igen', 'De retour en ligne'],
  // Accessibility
  accessibility: ['Accessibility', 'Ufikivu', 'Accessibilità', 'Barrierefreiheit', 'Toegankelijkheid', 'إمكانية الوصول', 'Tilgængelighed', 'Accessibilité'],
  textSize:    ['Text size', 'Ukubwa wa maandishi', 'Dimensione del testo', 'Textgröße', 'Tekstgrootte', 'حجم النص', 'Tekststørrelse', 'Taille du texte'],
  sizeNormal:  ['Standard', 'Kawaida', 'Standard', 'Standard', 'Standaard', 'عادي', 'Standard', 'Standard'],
  sizeLarge:   ['Large', 'Kubwa', 'Grande', 'Groß', 'Groot', 'كبير', 'Stor', 'Grand'],
  sizeXL:      ['Extra large', 'Kubwa zaidi', 'Molto grande', 'Sehr groß', 'Extra groot', 'كبير جداً', 'Ekstra stor', 'Très grand'],
  highContrast:['High contrast', 'Utofautishaji mkubwa', 'Contrasto elevato', 'Hoher Kontrast', 'Hoog contrast', 'تباين عالٍ', 'Høj kontrast', 'Contraste élevé'],
  reduceMotion:['Reduce motion', 'Punguza mwendo', 'Riduci le animazioni', 'Bewegung reduzieren', 'Minder beweging', 'تقليل الحركة', 'Reducer bevægelse', 'Réduire les animations'],
  skipToContent:['Skip to content', 'Ruka hadi maudhui', 'Vai al contenuto', 'Zum Inhalt springen', 'Naar de inhoud', 'انتقل إلى المحتوى', 'Spring til indhold', 'Aller au contenu'],
  // Fun facts
  funFactTitle:['Did you know?', 'Je, wajua?', 'Lo sapevate?', 'Wussten Sie schon?', 'Wist u dat?', 'هل تعلم؟', 'Vidste I det?', 'Le saviez-vous ?'],
  // Location page
  openInMaps:  ['Open in Google Maps', 'Fungua kwenye Google Maps', 'Apri in Google Maps', 'In Google Maps öffnen', 'Openen in Google Maps', 'افتح في خرائط Google', 'Åbn i Google Maps', 'Ouvrir dans Google Maps'],
  directions:  ['Get directions', 'Pata maelekezo', 'Indicazioni stradali', 'Route planen', 'Routebeschrijving', 'احصل على الاتجاهات', 'Rutevejledning', 'Itinéraire'],
  mapOf:       ['Map showing {name}', 'Ramani ya {name}', 'Mappa di {name}', 'Karte von {name}', 'Kaart van {name}', 'خريطة {name}', 'Kort over {name}', 'Carte de {name}'],
  address:     ['Address', 'Anwani', 'Indirizzo', 'Adresse', 'Adres', 'العنوان', 'Adresse', 'Adresse'],
  mapOffline:  ['The map needs an internet connection.', 'Ramani inahitaji muunganisho wa intaneti.', 'La mappa richiede una connessione internet.', 'Die Karte benötigt eine Internetverbindung.', 'De kaart heeft een internetverbinding nodig.', 'تحتاج الخريطة إلى اتصال بالإنترنت.', 'Kortet kræver internetforbindelse.', 'La carte nécessite une connexion Internet.'],
  // Payment page
  copy:        ['Copy', 'Nakili', 'Copia', 'Kopieren', 'Kopiëren', 'نسخ', 'Kopiér', 'Copier'],
  copied:      ['Copied', 'Imenakiliwa', 'Copiato', 'Kopiert', 'Gekopieerd', 'تم النسخ', 'Kopieret', 'Copié'],
  copyLabel:   ['Copy {label}', 'Nakili {label}', 'Copia {label}', '{label} kopieren', '{label} kopiëren', 'نسخ {label}', 'Kopiér {label}', 'Copier {label}'],
  sendPayment: ['Send payment confirmation', 'Tuma uthibitisho wa malipo', 'Invia conferma di pagamento', 'Zahlungsbestätigung senden', 'Betalingsbevestiging sturen', 'أرسل تأكيد الدفع', 'Send betalingsbekræftelse', 'Envoyer la confirmation de paiement'],
  sendPaymentHint: ['Opens WhatsApp with a message to your host. Add your payment reference, then send.', 'Inafungua WhatsApp na ujumbe kwa mwenyeji wako. Ongeza namba ya muamala, kisha utume.', 'Apre WhatsApp con un messaggio per il vostro host. Aggiungete il riferimento del pagamento, poi inviate.', 'Öffnet WhatsApp mit einer Nachricht an Ihre Gastgeber. Zahlungsreferenz ergänzen, dann senden.', 'Opent WhatsApp met een bericht aan uw gastheer. Voeg uw betalingsreferentie toe en verstuur.', 'يفتح واتساب برسالة إلى مضيفك. أضف مرجع الدفع ثم أرسل.', 'Åbner WhatsApp med en besked til jeres vært. Tilføj betalingsreferencen, og send.', 'Ouvre WhatsApp avec un message pour votre hôte. Ajoutez la référence du paiement, puis envoyez.'],
  anotherFact: ['Another fact', 'Ukweli mwingine', "Un'altra curiosità", 'Noch ein Fakt', 'Nog een weetje', 'معلومة أخرى', 'Endnu et fakta', 'Une autre anecdote'],
  // Extra services
  requestService:['Request', 'Omba', 'Richiedi', 'Anfragen', 'Aanvragen', 'اطلب', 'Forespørg', 'Demander'],
  ttRoute:     ['Route', 'Njia', 'Percorso', 'Strecke', 'Route', 'المسار', 'Rute', 'Trajet'],
  ttDays:      ['Days', 'Siku', 'Giorni', 'Tage', 'Dagen', 'الأيام', 'Dage', 'Jours'],
  ttTimes:     ['Times', 'Nyakati', 'Orari', 'Zeiten', 'Tijden', 'الأوقات', 'Tider', 'Horaires'],
  emailOpened: ['Your email app is opening with the confirmation. Tap send to share it with your host.', 'Programu yako ya barua pepe inafunguka na uthibitisho. Bonyeza tuma kumtumia mwenyeji wako.', "L'app email si sta aprendo con la conferma. Toccate invia per condividerla con l'host.", 'Ihre E-Mail-App öffnet sich mit der Bestätigung. Tippen Sie auf Senden, um sie Ihrem Gastgeber zu schicken.', 'Uw e-mailapp opent met de bevestiging. Tik op verzenden om deze met uw gastheer te delen.', 'يتم فتح تطبيق البريد الإلكتروني مع التأكيد. اضغط إرسال لمشاركته مع مضيفك.', 'Jeres e-mailapp åbner med bekræftelsen. Tryk send for at dele den med jeres vært.', "Votre application e-mail s'ouvre avec la confirmation. Appuyez sur envoyer pour la partager avec votre hôte."],
  retry:       ['Try again', 'Jaribu tena', 'Riprova', 'Erneut versuchen', 'Opnieuw proberen', 'حاول مرة أخرى', 'Prøv igen', 'Réessayer'],
};

const ORDER = LANGS.map(l => l.code);

/* t('key', {name}) → text in the chosen language, English if missing. */
export function makeT(lang) {
  const i = Math.max(0, ORDER.indexOf(lang));
  return (key, vars = {}) => {
    const row = T[key];
    if (!row) return key;
    let s = row[i] || row[0];
    for (const [k, v] of Object.entries(vars)) s = s.split('{' + k + '}').join(v);
    return s;
  };
}

/* Pick a saved content translation, falling back to English. */
export function pick(field, lang) {
  if (field == null) return '';
  if (typeof field === 'string') return field;
  return (field[lang] && String(field[lang]).trim()) ? field[lang] : (field.en || '');
}
