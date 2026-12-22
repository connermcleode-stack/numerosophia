// ============================================================================
// FORMATTAZIONE E VALIDAZIONE DINAMICA DELLA DATA
// ============================================================================

/**
 * Intercetta l'input della data durante la digitazione, formattandolo in GG/MM/AAAA
 * ed evitando che il cursore salti in modo anomalo ad ogni carattere.
 * @param {HTMLInputElement} input - L'elemento input del DOM
 */
function formattaEValidaData(input) {
    let cursorPosition = input.selectionStart;
    let originalLength = input.value.length;

    let v = input.value.replace(/\D/g, '').slice(0, 8);
    
    if (v.length >= 2) {
        let giorno = parseInt(v.slice(0, 2), 10);
        if (giorno > 31) v = '31' + v.slice(2);
        if (giorno === 0) v = '01' + v.slice(2);
    }
    
    if (v.length >= 4) {
        let mese = parseInt(v.slice(2, 4), 10);
        if (mese > 12) v = v.slice(0, 2) + '12' + v.slice(4);
        if (mese === 0) v = v.slice(0, 2) + '01' + v.slice(4);
    }
    
    if (v.length >= 5) {
        input.value = `${v.slice(0, 2)}/${v.slice(2, 4)}/${v.slice(4)}`;
    } else if (v.length >= 3) {
        input.value = `${v.slice(0, 2)}/${v.slice(2)}`;
    } else {
        input.value = v;
    }

    let newLength = input.value.length;
    cursorPosition = cursorPosition + (newLength - originalLength);
    input.setSelectionRange(cursorPosition, cursorPosition);
}

// ============================================================================
// MOTORE DI CALCOLO NUMEROLOGICO PITAGORICO
// ============================================================================

const tabellaPitagorica = {
    'A': 1, 'B': 2, 'C': 3, 'D': 4, 'E': 5, 'F': 6, 'G': 7, 'H': 8, 'I': 9,
    'J': 1, 'K': 2, 'L': 3, 'M': 4, 'N': 5, 'O': 6, 'P': 7, 'Q': 8, 'R': 9,
    'S': 1, 'T': 2, 'U': 3, 'V': 4, 'W': 5, 'X': 6, 'Y': 7, 'Z': 8
};

if (!window.databaseArchetipi) {
    window.databaseArchetipi = {};
}

/**
 * Riduce un numero mantenendo i Numeri Maestri (11, 22, 33) e,
 * se si tratta di dati anagrafici o calcoli speciali abilitati, i Numeri Karmici (13, 14, 16, 19).
 */
function riduciNumero(numero, isDatiAnagrafici = false) {
    const maestri = [11, 22, 33];
    const karmici = [13, 14, 16, 19];
    
    if (numero <= 9 || maestri.includes(numero) || (isDatiAnagrafici && karmici.includes(numero))) {
        return numero;
    }
    
    let somma = numero.toString().split('').reduce((acc, cifra) => acc + parseInt(cifra, 10), 0);
    return riduciNumero(somma, isDatiAnagrafici);
}

/**
 * Riduce un numero a una sola cifra (da 1 a 9) in modo stretto,
 * senza interruzioni per Maestri o Karmici.
 */
function riduciMonocifraStretta(numero) {
    if (numero <= 9) return numero;
    let somma = numero.toString().split('').reduce((acc, cifra) => acc + parseInt(cifra, 10), 0);
    return riduciMonocifraStretta(somma);
}

/**
 * Pulisce il testo rimuovendo accents, caratteri speciali e spazi.
 */
function pulisciTesto(testo) {
    if (!testo) return "";
    return testo.normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .toUpperCase()
                .replace(/[^A-Z]/g, "");
}

/**
 * Calcola separatamente i valori di Anima, Persona ed Espressione da una stringa.
 */
function calcolaStringaNumerica(testo) {
    const testoPulito = pulisciTesto(testo);
    const vocaliSet = ['A', 'E', 'I', 'O', 'U'];
    let sAnima = 0, sPersona = 0, sEspressione = 0;
    
    for (let l of testoPulito) {
        let v = tabellaPitagorica[l] || 0;
        if (v > 0) {
            sEspressione += v;
            if (vocaliSet.includes(l)) { 
                sAnima += v; 
            } else { 
                sPersona += v; 
            }
        }
    }
    
    return {
        anima: riduciNumero(sAnima, true),
        persona: riduciNumero(sPersona, true),
        espressione: riduciNumero(sEspressione, true)
    };
}

// ============================================================================
// REGISTA CENTRALE: ESEGUI CALCOLO COMPLETO (TAVOLA SINGOLA)
// ============================================================================
let testoCopiaGlobale = "";

function eseguiCalcoloCompleto() {
    // 1. Recupero Input dal DOM
    const nome = document.getElementById('nome').value.trim();
    const cognome = document.getElementById('cognome').value.trim();
    const soprannome = document.getElementById('soprannome')?.value.trim() || "";
    const dataRaw = document.getElementById('dataNascita').value.trim();
    let haCalcolatoQualcosa = false;

    if (dataRaw && dataRaw.length < 10) {
        alert("Per favore, inserisci una data di nascita completa (GG/MM/AAAA) oppure svuota il campo.");
        return;
    }

    let dataNascita = dataRaw ? dataRaw : "";
    const annoTarget = parseInt(document.getElementById('anno')?.value || document.getElementById('annoCorrente')?.value) || 2026;

    if (!nome && !cognome && !soprannome && !dataNascita) {
        alert("Inserisci almeno un campo per generare la tavola.");
        return;
    }

    function format(num) {
        if (!num) return "";
        if ([11, 22, 33, 13, 14, 16, 19].includes(num)) return `${num}/${riduciMonocifraStretta(num)}`;
        return num;
    }

    function estraiNomeArchetipo(num) {
        if (!num) return "Archetipo";
        let base = riduciMonocifraStretta(num);
        return (window.databaseArchetipi[num] || window.databaseArchetipi[base] || { nome: "Archetipo" }).nome;
    }

    const compilaSchedaSicura = (typeof compilaScheda === 'function') ? compilaScheda : function(n) { return ""; };

    testoCopiaGlobale = "--- QUADRO NUMEROLOGICO PITAGORICO COMPLETO ---\n\n";
    if (nome || cognome) testoCopiaGlobale += `Analisi per: ${nome} ${cognome}\n`;
    if (soprannome) testoCopiaGlobale += `Firma Alternativa: ${soprannome}\n`;
    if (dataNascita) testoCopiaGlobale += `Data di Nascita: ${dataNascita}\n`;
    testoCopiaGlobale += `----------------------------------------------\n\n`;


    // 2. Calcoli sul Nome e Cognome (Dati Anagrafici)
    let datiTesto = { anima: "", persona: "", espressione: "" };
    if (nome || cognome) {
        const nomeCompleto = `${nome} ${cognome}`;
        datiTesto = calcolaStringaNumerica(nomeCompleto);

        if (document.getElementById('numAnima')) document.getElementById('numAnima').innerText = format(datiTesto.anima);
        if (document.getElementById('descAnima')) document.getElementById('descAnima').innerHTML = compilaSchedaSicura(datiTesto.anima);
        
        if (document.getElementById('numPersona')) document.getElementById('numPersona').innerText = format(datiTesto.persona);
        if (document.getElementById('descPersona')) document.getElementById('descPersona').innerHTML = compilaSchedaSicura(datiTesto.persona);
        
        if (document.getElementById('numEspressione')) document.getElementById('numEspressione').innerText = format(datiTesto.espressione);
        if (document.getElementById('descEspressione')) document.getElementById('descEspressione').innerHTML = compilaSchedaSicura(datiTesto.espressione);

        testoCopiaGlobale += `Numero dell'Anima (Intimo): ${format(datiTesto.anima)}\n`;
        testoCopiaGlobale += `Numero della Persona (Pubblico): ${format(datiTesto.persona)}\n`;
        testoCopiaGlobale += `Numero dell'Io (Espressione Anagrafica): ${format(datiTesto.espressione)}\n`;
        
        if (document.getElementById('bloccoAnagrafica')) document.getElementById('bloccoAnagrafica').style.display = 'block';
        haCalcolatoQualcosa = true;
    } else {
        if (document.getElementById('bloccoAnagrafica')) document.getElementById('bloccoAnagrafica').style.display = 'none';
    }

    // ============================================================================
    // 3. Calcoli sulla Data di Nascita
    // ============================================================================
    let giornoIsolato = "", destino = "", annoPersonale = "", giornoPersonale = "";
    let cForm = "", cProd = "", cConc = "";
    let p1 = "", p2 = "", p3 = "", p4 = "";
    let oGiov = "", oMat = "", oPrinc = "";

    if (dataNascita && dataNascita.length === 10) {
        const parti = dataNascita.split('/');
        const g = parseInt(parti[0], 10);
        const m = parseInt(parti[1], 10);
        const a = parseInt(parti[2], 10);

        if (!isNaN(g) && !isNaN(m) && !isNaN(a)) {
            const rGiorno = riduciNumero(g, true);
            const rMese = riduciNumero(m, true);
            const rAnno = riduciNumero(a, true);

            const rGiornoStretto = riduciMonocifraStretta(g);
            const rMeseStretto = riduciMonocifraStretta(m);
            const rAnnoStretto = riduciMonocifraStretta(a);

            giornoIsolato = rGiorno;
            
            const cifreData = dataNascita.replace(/[^0-9]/g, ''); 
            let sommaLineareDestino = 0;
            for (let i = 0; i < cifreData.length; i++) {
                sommaLineareDestino += parseInt(cifreData[i], 10);
            }
            destino = riduciNumero(sommaLineareDestino, true);

            cForm = rMese;
            cProd = rGiorno;
            cConc = rAnno;

            p1 = riduciNumero(rMeseStretto + rGiornoStretto, true);
            p2 = riduciNumero(rGiornoStretto + rAnnoStretto, true);
            p3 = riduciNumero(p1 + p2, true);
            p4 = riduciNumero(rMeseStretto + rAnnoStretto, true);

            oGiov = Math.abs(rMeseStretto - rGiornoStretto);
            oMat = Math.abs(rGiornoStretto - rAnnoStretto);
            oPrinc = Math.abs(oGiov - oMat);

            annoPersonale = riduciNumero(rGiornoStretto + rMeseStretto + riduciMonocifraStretta(annoTarget), false);
            
            const oggi = new Date();
            const rOggiGiorno = riduciMonocifraStretta(oggi.getDate());
            const rOggiMese = riduciMonocifraStretta(oggi.getMonth() + 1);
            
           // FORZATURA GIORNO PERSONALE (Solo cifre da 1 a 9, senza Maestri né Karmici)
	   giornoPersonale = riduciMonocifraStretta(riduciMonocifraStretta(annoPersonale) + rOggiGiorno + rOggiMese);

// ============================================================================
// RENDERING GIORNO DI NASCITA (ANTEPRIMA E MODALE UNIFICATA)
// ============================================================================
if (document.getElementById('numGiornoIsolato')) {
    document.getElementById('numGiornoIsolato').innerText = g; // Es. 20
}

const sorgenteTesti = window.TESTI_PITAGORA || TESTI_PITAGORA;

if (document.getElementById('descGiornoIsolato') && sorgenteTesti && sorgenteTesti.GIORNI_NASCITA && sorgenteTesti.GIORNI_NASCITA[g]) {
    const t = sorgenteTesti.GIORNI_NASCITA[g];
    const archetipoG = sorgenteTesti.ARCHETIPI_GIORNI[g] || "";

    // Calcolo del numero della carta
    let numeroCarta = g;
    const karmiciEMaestri = [11, 13, 14, 16, 19, 22, 33, 44];

    if (!karmiciEMaestri.includes(g) && g > 9) {
        let somma = g;
        while (somma > 9 && !karmiciEMaestri.includes(somma)) {
            somma = String(somma).split('').reduce((acc, digit) => acc + parseInt(digit), 0);
        }
        numeroCarta = somma;
    }

    const archetipoGBreve = archetipoG
        .replace(/\s*\([^)]*\)/g, '')
        .replace(/^Archetipo:\s*/i, '')
        .trim();
    const archetipoGFormattato = (archetipoG || '').replace(/\s*\(/, '<br>(');

    // Inserimento HTML con .testo-segreto incluso per la modale unica
    document.getElementById('descGiornoIsolato').innerHTML = `
        <div class="anteprima-card" onclick="apriApprofondimento(this, 'giorno')">
            <img src="carte/${numeroCarta}.png" alt="${archetipoG}" class="img-carta" onerror="this.style.display='none';">
            <h4 class="titolo-archetipo">${archetipoGBreve}</h4>
            
            
            <div class="testo-segreto" style="display:none;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <img src="carte/${numeroCarta}.png" alt="${archetipoG}" style="max-width: 130px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.4);">
                </div>

                <h3 class="archetipo-nome">
                    Archetipo: ${archetipoGFormattato}
                </h3>

                <div style="background: rgba(212, 175, 55, 0.06); border: 1px solid rgba(212, 175, 55, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: center;">
                    <h4 style="color: #d4af37; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">Doti</h4>
                    <p style="margin: 0; font-style: italic; opacity: 0.9; font-size: 0.95em; line-height: 1.4;">${t.sottotitolo || ''}</p>
                </div>

                <div style="background: rgba(30, 58, 138, 0.25); border: 1px solid rgba(59, 130, 246, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: center;">
                    <h4 style="color: #60a5fa; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">Significato</h4>
                    <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.introduzione || ''}</p>
                </div>

                <div style="background: rgba(185, 28, 28, 0.15); border: 1px solid rgba(239, 68, 68, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: left;">
                    <h4 style="color: #f87171; margin-top: 0; margin-bottom: 8px; font-size: 0.95em;">PUNTI DEBOLI</h4>
                    <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.puntiDeboli || ''}</p>
                </div>

                <div style="background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(52, 211, 153, 0.35); border-radius: 8px; text-align: left;">
                    <h4 style="color: #34d399; margin-top: 0; margin-bottom: 8px; font-size: 0.95em;">PROFESSIONI IDEALI</h4>
                    <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.professioniIdeali || ''}</p>
                </div>
            </div>
        </div>
    `;
}
           if (document.getElementById('numCammino')) document.getElementById('numCammino').innerText = format(destino);
if (document.getElementById('descCammino')) document.getElementById('descCammino').innerHTML = compilaSchedaSicura(destino);

if (document.getElementById('numAnnoPers')) document.getElementById('numAnnoPers').innerText = format(annoPersonale);
if (document.getElementById('descAnnoPers')) document.getElementById('descAnnoPers').innerHTML = compilaSchedaSicura(annoPersonale);

if (document.getElementById('numGiornoPers')) document.getElementById('numGiornoPers').innerText = format(giornoPersonale);
if (document.getElementById('descGiornoPers')) document.getElementById('descGiornoPers').innerHTML = compilaSchedaSicura(giornoPersonale);

const maestriEKarmiciValidi = [11, 22, 13, 14, 16, 19];

const valDestinoCiclo = maestriEKarmiciValidi.includes(destino)
    ? destino
    : riduciMonocifraStretta(destino);

const fineC1 = 36 - valDestinoCiclo;
const fineC2 = fineC1 + 9;
const fineC3 = fineC2 + 9;

if (document.getElementById('etaCicloForm')) document.getElementById('etaCicloForm').innerText = `Da 0 a ${fineC1} anni`;
if (document.getElementById('etaCicloProd')) document.getElementById('etaCicloProd').innerText = `Da ${fineC1 + 1} a ${fineC2} anni`;
if (document.getElementById('etaCicloConc')) document.getElementById('etaCicloConc').innerText = `Da ${fineC2 + 1} anni in poi`;

// Aggiornamento schede e garanzia di sincronizzazione del contenuto modale (.testo-segreto)
if (document.getElementById('numCicloForm')) document.getElementById('numCicloForm').innerText = format(cForm);
if (document.getElementById('descCicloForm')) {
    const elC1 = document.getElementById('descCicloForm');
    elC1.innerHTML = compilaSchedaSicura(cForm);
}

if (document.getElementById('numCicloProd')) document.getElementById('numCicloProd').innerText = format(cProd);
if (document.getElementById('descCicloProd')) {
    const elC2 = document.getElementById('descCicloProd');
    elC2.innerHTML = compilaSchedaSicura(cProd);
}

if (document.getElementById('numCicloConc')) document.getElementById('numCicloConc').innerText = format(cConc);
if (document.getElementById('descCicloConc')) {
    const elC3 = document.getElementById('descCicloConc');
    elC3.innerHTML = compilaSchedaSicura(cConc);
}
// ============================================================================
// ANNO PERSONALE (RENDERING ANTEPRIMA E MODALE UNIFICATA)
// ============================================================================
if (document.getElementById('numAnnoPers')) {
    document.getElementById('numAnnoPers').innerText = format(annoPersonale);
}

if (document.getElementById('descAnnoPers')) {
    const srcText = window.TESTI_PITAGORA || window.TESTI_CICLI || (typeof TESTI_CICLI !== 'undefined' ? TESTI_CICLI : null);
    const mapData = srcText?.annoPersonale || srcText?.ANNI_PERSONALI;

    if (mapData && mapData[annoPersonale]) {
        const t = mapData[annoPersonale];
        const archetipoAP = t.nome || "";
        const archetipoAPBreve = archetipoAP
            .replace(/\s*\([^)]*\)/g, '')
            .replace(/^Archetipo(?:\s+\d+)?\s*:\s*/i, '')
            .trim();
        const archetipoAPFormattato = (archetipoAP || '').replace(/\s*\(/, '<br>(');

        document.getElementById('descAnnoPers').innerHTML = `
            <div class="anteprima-card" onclick="apriApprofondimento(this, 'anno')">
                <img src="carte/${annoPersonale}.png" alt="${archetipoAP}" class="img-carta" onerror="this.style.display='none';">
                <h4 class="titolo-archetipo">${archetipoAPBreve}</h4>
        
                
                <div class="testo-segreto" style="display:none;">
                    <div style="text-align: center; margin-bottom: 20px;">
                        <img src="carte/${annoPersonale}.png" alt="${archetipoAP}" style="max-width: 130px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.4);">
                    </div>

                    <h3 class="archetipo-nome">${archetipoAPFormattato}</h3>

                    ${t.sottotitolo ? `
                    <div style="background: rgba(212, 175, 55, 0.06); border: 1px solid rgba(212, 175, 55, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: center;">
                        <h4 style="color: #d4af37; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">Doti & Energia</h4>
                        <p style="margin: 0; font-style: italic; opacity: 0.9; font-size: 0.95em; line-height: 1.4;">${t.sottotitolo}</p>
                    </div>
                    ` : ''}

                    ${t.introduzione ? `
                    <div style="background: rgba(30, 58, 138, 0.25); border: 1px solid rgba(59, 130, 246, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: center;">
                        <h4 style="color: #60a5fa; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">Significato dell'Anno</h4>
                        <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.introduzione}</p>
                    </div>
                    ` : ''}

                    ${t.opportunita ? `
                    <div style="background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(52, 211, 153, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: left;">
                        <h4 style="color: #34d399; margin-top: 0; margin-bottom: 8px; font-size: 0.95em;">OPPORTUNITÀ</h4>
                        <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.opportunita}</p>
                    </div>
                    ` : ''}

                    ${t.sfide ? `
                    <div style="background: rgba(185, 28, 28, 0.15); border: 1px solid rgba(239, 68, 68, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: left;">
                        <h4 style="color: #f87171; margin-top: 0; margin-bottom: 8px; font-size: 0.95em;">SFIDE</h4>
                        <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.sfide}</p>
                    </div>
                    ` : ''}

                    ${t.consigliPratici ? `
                    <div style="background: rgba(168, 85, 247, 0.15); border: 1px solid rgba(192, 132, 252, 0.35); border-radius: 8px; padding: 15px; text-align: left;">
                        <h4 style="color: #c084fc; margin-top: 0; margin-bottom: 8px; font-size: 0.95em;">CONSIGLI PRATICI</h4>
                        <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.consigliPratici}</p>
                    </div>
                    ` : ''}
                </div>
            </div>
        `;
    } else {
        document.getElementById('descAnnoPers').innerHTML = compilaSchedaSicura(annoPersonale);
    }
}
// ==========================================
// GIORNO PERSONALE (ANTEPRIMA)
// ==========================================
const numGP = parseInt(giornoPersonale, 10);
if (document.getElementById('numGiornoPers') && !isNaN(numGP)) {
    document.getElementById('numGiornoPers').innerText = numGP;
}

const mappaGiorniGP =
    (window.TESTI_PITAGORA || (typeof TESTI_PITAGORA !== 'undefined' ? TESTI_PITAGORA : null))?.giornoPersonale ||
    (window.TESTI_PITAGORA || (typeof TESTI_PITAGORA !== 'undefined' ? TESTI_PITAGORA : null))?.GIORNI_PERSONALI;

const datiGP = mappaGiorniGP ? (mappaGiorniGP[numGP] || mappaGiorniGP[String(numGP)]) : null;

if (document.getElementById('descGiornoPers') && datiGP) {
    const archetipoGP = datiGP.archetipo || datiGP.nome || "";
    const archetipoGPBreve = archetipoGP
        .replace(/\s*\([^)]*\)/g, '')
        .replace(/^Archetipo(?:\s+\d+)?\s*:\s*/i, '')
        .trim();

    document.getElementById('descGiornoPers').innerHTML = `
        <div class="anteprima-card"
             style="cursor: pointer;"
             onclick="event.stopPropagation(); if (typeof window.apriModalGiornoPersonale === 'function') { window.apriModalGiornoPersonale(${numGP}); } else if (typeof apriModalGiornoPersonale === 'function') { apriModalGiornoPersonale(${numGP}); } else if (typeof apriApprofondimento === 'function') { apriApprofondimento(this); }">
            <img src="carte/${numGP}.png" alt="${archetipoGPBreve}" class="img-carta" onerror="this.style.display='none';">
            <div class="card-testi-col">
                <h4 class="titolo-archetipo">${archetipoGPBreve}</h4>
            </div>
        </div>
    `;
}

// ============================================================================
// GIORNO PERSONALE (FUNZIONE MODALE)
// ============================================================================
function apriModalGiornoPersonale(giorno) {
    // 1. Forzatura riduzione a numero compreso tra 1 e 9
    let giornoRidotto = parseInt(giorno, 10);
    while (giornoRidotto > 9) {
        giornoRidotto = giornoRidotto.toString().split('').reduce((acc, d) => acc + parseInt(d, 10), 0);
    }

    // 2. Recupero mappa dei dati (cerca prima giornoPersonale, poi GIORNI_PERSONALI)
    const srcTesti = window.TESTI_PITAGORA || TESTI_PITAGORA;
    const tMap = srcTesti?.giornoPersonale || srcTesti?.GIORNI_PERSONALI;
    
    if (!tMap || !tMap[giornoRidotto]) {
        console.warn("Testi Giorno Personale non trovati per il numero:", giornoRidotto);
        return;
    }

    const t = tMap[giornoRidotto];
    const archetipo = t.archetipo || t.nome || "";
    const archetipoFormattato = (archetipo || '').replace(/\s*\(/, '<br>(');

    // 3. Recupero elementi DOM della modale
    const titoloModale = document.getElementById('modaleTitolo');
    const sottotitoloModale = document.getElementById('modaleSottotitolo');
    const contenutoModale = document.getElementById('modaleContenuto');
    const modaleContainer = document.getElementById('modaleApprofondimento');

    if (titoloModale) titoloModale.innerText = `Giorno Personale ${giornoRidotto}`;
    if (sottotitoloModale) sottotitoloModale.innerHTML = "";

    // 4. Iniezione del layout specifico per il Giorno Personale (titolo completo nella modale)
    if (contenutoModale) {
        contenutoModale.innerHTML = `
            <div style="text-align: center; margin-bottom: 20px;">
                <img src="carte/${giornoRidotto}.png" alt="${archetipo}" onerror="this.style.display='none';" style="max-width: 130px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.4);">
            </div>

            <h3 class="archetipo-nome">${archetipoFormattato}</h3>

            ${t.paroleChiave ? `
            <div style="background: rgba(212, 175, 55, 0.06); border: 1px solid rgba(212, 175, 55, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: center;">
                <h4 style="color: #d4af37; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">Qualità</h4>
                <p style="margin: 0; font-style: italic; opacity: 0.9; font-size: 0.95em; line-height: 1.4;">${t.paroleChiave}</p>
            </div>
            ` : ''}

            ${t.descrizione ? `
            <div style="background: rgba(30, 58, 138, 0.25); border: 1px solid rgba(59, 130, 246, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: center;">
                <h4 style="color: #60a5fa; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">ENERGIA DEL GIORNO</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.descrizione}</p>
            </div>
            ` : ''}

            ${t.lavoro ? `
            <div style="background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(52, 211, 153, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: left;">
                <h4 style="color: #34d399; margin-top: 0; margin-bottom: 8px; font-size: 0.95em;">LAVORO</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.lavoro}</p>
            </div>
            ` : ''}

            ${t.amore ? `
            <div style="background: rgba(236, 72, 153, 0.12); border: 1px solid rgba(244, 114, 182, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: left;">
                <h4 style="color: #f472b6; margin-top: 0; margin-bottom: 8px; font-size: 0.95em;">AMORE</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.amore}</p>
            </div>
            ` : ''}

            ${t.daEvitare ? `
            <div style="background: rgba(185, 28, 28, 0.15); border: 1px solid rgba(239, 68, 68, 0.35); border-radius: 8px; padding: 15px; text-align: left;">
                <h4 style="color: #f87171; margin-top: 0; margin-bottom: 8px; font-size: 0.95em;">DA EVITARE</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.daEvitare}</p>
            </div>
            ` : ''}
        `;
    }

    if (modaleContainer) modaleContainer.style.display = 'flex';
}
window.apriModalGiornoPersonale = apriModalGiornoPersonale;

// ==========================================
// DESTINO (ANTEPRIMA)
// ==========================================
let numDestinoVal = 0;
if (typeof numeroDestino !== 'undefined' && numeroDestino) {
    numDestinoVal = parseInt(String(numeroDestino).split('/')[0], 10);
} else if (window.numeroDestino) {
    numDestinoVal = parseInt(String(window.numeroDestino).split('/')[0], 10);
} else if (typeof destino !== 'undefined' && destino) {
    numDestinoVal = parseInt(String(destino).split('/')[0], 10);
} else if (document.getElementById('numCammino')?.innerText) {
    numDestinoVal = parseInt(document.getElementById('numCammino').innerText.split('/')[0], 10);
}

if (numDestinoVal && !isNaN(numDestinoVal)) {
    const mappaDestino =
        window.DESTINO_ANIMA?.destino ||
        (window.TESTI_PITAGORA || (typeof TESTI_PITAGORA !== 'undefined' ? TESTI_PITAGORA : null))?.destino;

    const datiDestino = mappaDestino ? (mappaDestino[numDestinoVal] || mappaDestino[String(numDestinoVal)]) : null;

    if (document.getElementById('descCammino') && datiDestino) {
        const nomeDestino = datiDestino.nome || "";
        const nomeBreveDestino = nomeDestino
            .replace(/\s*\([^)]*\)/g, '')
            .replace(/^Archetipo(?:\s+\d+)?\s*:\s*/i, '')
            .trim();

        document.getElementById('descCammino').innerHTML = `
            <div class="anteprima-card"
                 style="cursor: pointer;"
                 onclick="event.stopPropagation(); if (typeof window.apriModalDestino === 'function') { window.apriModalDestino(${numDestinoVal}); } else if (typeof apriModalDestino === 'function') { apriModalDestino(${numDestinoVal}); } else if (typeof apriApprofondimento === 'function') { apriApprofondimento(this); }">
                <img src="carte/${numDestinoVal}.png" alt="${nomeBreveDestino}" class="img-carta" onerror="this.style.display='none';">
                <div class="card-testi-col">
                    <h4 class="titolo-archetipo">${nomeBreveDestino}</h4>
                </div>
            </div>
        `;
    }
}

// ============================================================================
// NUMERO DEL DESTINO (FUNZIONE MODALE)
// ============================================================================
function apriModalDestino(numero) {
    const num = parseInt(numero, 10);

    // Diamo PRIORITÀ assoluta al nuovo file DESTINO_ANIMA
    const srcTesti = window.DESTINO_ANIMA || window.TESTI_DESTINO_ANIMA || window.TESTI_PITAGORA;
    const tMap = srcTesti?.destino;
    
    if (!tMap || !tMap[num]) {
        console.warn("Testi Destino non trovati per il numero:", num);
        return;
    }

    const t = tMap[num];
    const nomeArchetipo = t.nome || "";
    const nomeFormattato = (nomeArchetipo || '').replace(/\s*\(/, '<br>(');

    // Contenitori DOM
    const titoloModale = document.getElementById('modaleTitolo');
    const sottotitoloModale = document.getElementById('modaleSottotitolo');
    const contenutoModale = document.getElementById('modaleContenuto');
    const modaleContainer = document.getElementById('modaleApprofondimento');

    if (titoloModale) titoloModale.innerText = `DESTINO ${num}`;
    if (sottotitoloModale) sottotitoloModale.innerHTML = "";

    // Iniezione con la nuova struttura (introduzione, opportunita, sfide, consigliPratici, carriera)
    if (contenutoModale) {
        contenutoModale.innerHTML = `
            <div style="text-align: center; margin-bottom: 20px;">
                <img src="carte/${num}.png" alt="${nomeArchetipo}" style="max-width: 130px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.4);" onerror="this.style.display='none';">
            </div>

            <h3 class="archetipo-nome" style="text-align: center; margin-bottom: 15px;">${nomeFormattato}</h3>
            ${t.sottotitolo ? `
	    <div style="background: rgba(212, 175, 55, 0.06); border: 1px solid rgba(212, 175, 55, 0.35); border-radius: 8px; padding: 12px; margin-bottom: 15px; text-align: center;">
    	    <h4 style="color: #d4af37; margin-top: 0; margin-bottom: 6px; font-size: 0.95em; text-transform: uppercase;">QUALITÀ</h4>
   	    <p style="margin: 0; font-style: italic; color: #d4af37; font-size: 0.95em; line-height: 1.4;">${t.sottotitolo}</p>
	    </div>
	    ` : ''}

            ${t.introduzione ? `
            <div style="background: rgba(30, 58, 138, 0.25); border: 1px solid rgba(59, 130, 246, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: left;">
                <h4 style="color: #60a5fa; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">SCOPO E CAMMINO DI VITA</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.introduzione}</p>
            </div>
            ` : ''}

            ${t.opportunita ? `
            <div style="background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(52, 211, 153, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: left;">
                <h4 style="color: #34d399; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">POTENZIALI E PUNTI DI FORZA</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.opportunita}</p>
            </div>
            ` : ''}

            ${t.sfide ? `
            <div style="background: rgba(185, 28, 28, 0.15); border: 1px solid rgba(239, 68, 68, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: left;">
                <h4 style="color: #f87171; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">SFIDE E TENDENZE DA SUPERARE</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.sfide}</p>
            </div>
            ` : ''}

            ${t.consigliPratici ? `
            <div style="background: rgba(147, 51, 234, 0.12); border: 1px solid rgba(192, 132, 252, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: left;">
                <h4 style="color: #c084fc; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">CONSIGLI EVOLUTIVI</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.consigliPratici}</p>
            </div>
            ` : ''}

            ${t.carriera ? `
            <div style="background: rgba(234, 179, 8, 0.12); border: 1px solid rgba(250, 204, 21, 0.35); border-radius: 8px; padding: 15px; text-align: left;">
                <h4 style="color: #facc15; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">CARRIERA E AMBITI FAVORITI</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.carriera}</p>
            </div>
            ` : ''}
        `;
    }

    if (modaleContainer) modaleContainer.style.display = 'flex';
}
window.apriModalDestino = apriModalDestino;

// ==========================================
// ANIMA (ANTEPRIMA)
// ==========================================
let numAnimaVal = 0;
if (typeof numeroAnima !== 'undefined' && numeroAnima) {
    numAnimaVal = parseInt(String(numeroAnima).split('/')[0], 10);
} else if (window.numeroAnima) {
    numAnimaVal = parseInt(String(window.numeroAnima).split('/')[0], 10);
} else if (typeof datiTesto !== 'undefined' && datiTesto?.anima) {
    numAnimaVal = parseInt(String(datiTesto.anima).split('/')[0], 10);
} else if (document.getElementById('numAnima')?.innerText) {
    numAnimaVal = parseInt(document.getElementById('numAnima').innerText.split('/')[0], 10);
}

if (numAnimaVal && !isNaN(numAnimaVal)) {
    const mappaAnima =
        window.DESTINO_ANIMA?.anima ||
        (window.TESTI_PITAGORA || (typeof TESTI_PITAGORA !== 'undefined' ? TESTI_PITAGORA : null))?.anima;

    const datiAnima = mappaAnima ? (mappaAnima[numAnimaVal] || mappaAnima[String(numAnimaVal)]) : null;

    if (document.getElementById('descAnima') && datiAnima) {
        const nomeAnima = datiAnima.nome || "";
        const nomeBreveAnima = nomeAnima
            .replace(/\s*\([^)]*\)/g, '')
            .replace(/^Archetipo(?:\s+\d+)?\s*:\s*/i, '')
            .trim();

        document.getElementById('descAnima').innerHTML = `
            <div class="anteprima-card"
                 style="cursor: pointer;"
                 onclick="event.stopPropagation(); if (typeof window.apriModalAnima === 'function') { window.apriModalAnima(${numAnimaVal}); } else if (typeof apriModalAnima === 'function') { apriModalAnima(${numAnimaVal}); } else if (typeof apriApprofondimento === 'function') { apriApprofondimento(this); }">
                <img src="carte/${numAnimaVal}.png" alt="${nomeBreveAnima}" class="img-carta" onerror="this.style.display='none';">
                <div class="card-testi-col">
                    <h4 class="titolo-archetipo">${nomeBreveAnima}</h4>
                </div>
            </div>
        `;
    }
}
// ============================================================================
// NUMERO DELL'ANIMA (FUNZIONE MODALE)
// ============================================================================
function apriModalAnima(numero) {
    const num = parseInt(numero, 10);

    // Priorità assoluta al ramo .anima di DESTINO_ANIMA
    const srcTesti = window.DESTINO_ANIMA || window.TESTI_DESTINO_ANIMA || window.TESTI_PITAGORA;
    const tMap = srcTesti?.anima;
    
    if (!tMap || !tMap[num]) {
        console.warn("Testi Anima non trovati per il numero:", num);
        return;
    }

    const t = tMap[num];
    const nomeArchetipo = t.nome || "";
    const nomeFormattato = (nomeArchetipo || '').replace(/\s*\(/, '<br>(');

    // Contenitori DOM per la modale
    const titoloModale = document.getElementById('modaleTitolo');
    const sottotitoloModale = document.getElementById('modaleSottotitolo');
    const contenutoModale = document.getElementById('modaleContenuto');
    const modaleContainer = document.getElementById('modaleApprofondimento');

    if (titoloModale) titoloModale.innerText = `ANIMA (Chi sei dentro) ${num}`;
    if (sottotitoloModale) sottotitoloModale.innerHTML = "";

    // Iniezione del layout adattato per l'Anima
    if (contenutoModale) {
        contenutoModale.innerHTML = `
            <div style="text-align: center; margin-bottom: 20px;">
                <img src="carte/${num}.png" alt="${nomeArchetipo}" style="max-width: 130px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.4);" onerror="this.style.display='none';">
            </div>
            <div class="archetipo-nome" style="margin-bottom: 15px;">${nomeFormattato}</div>

            ${t.sottotitolo ? `
            <div style="background: rgba(212, 175, 55, 0.06); border: 1px solid rgba(212, 175, 55, 0.35); border-radius: 8px; padding: 12px; margin-bottom: 15px; text-align: center;">
                <h4 style="color: #d4af37; margin-top: 0; margin-bottom: 6px; font-size: 0.95em; text-transform: uppercase;">QUALITÀ E ANELITO PROFONDO</h4>
                <p style="margin: 0; font-style: italic; color: #d4af37; font-size: 0.95em; line-height: 1.4;">${t.sottotitolo}</p>
            </div>
            ` : ''}

            ${t.introduzione ? `
            <div style="background: rgba(147, 51, 234, 0.15); border: 1px solid rgba(192, 132, 252, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: left;">
                <h4 style="color: #c084fc; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">SPINTA INTERIORE ED ESSENZA</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.introduzione}</p>
            </div>
            ` : ''}

            ${t.opportunita ? `
            <div style="background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(52, 211, 153, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: left;">
                <h4 style="color: #34d399; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">DONI SPIRITUALI E RISORSE</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.opportunita}</p>
            </div>
            ` : ''}

            ${t.sfide ? `
            <div style="background: rgba(185, 28, 28, 0.15); border: 1px solid rgba(239, 68, 68, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: left;">
                <h4 style="color: #f87171; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">PROVE KARMICHE ED OMBRE</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.sfide}</p>
            </div>
            ` : ''}

            ${t.consigliPratici ? `
            <div style="background: rgba(59, 130, 246, 0.15); border: 1px solid rgba(96, 165, 250, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: left;">
                <h4 style="color: #60a5fa; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">CONSIGLI PER LA TRASMUTAZIONE</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.consigliPratici}</p>
            </div>
            ` : ''}

            ${t.carriera ? `
            <div style="background: rgba(234, 179, 8, 0.12); border: 1px solid rgba(250, 204, 21, 0.35); border-radius: 8px; padding: 15px; text-align: left;">
                <h4 style="color: #facc15; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">ESPRESSIONE NEL MONDO E VOCAZIONE</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.carriera}</p>
            </div>
            ` : ''}
        `;
    }

    if (modaleContainer) modaleContainer.style.display = 'flex';
}
window.apriModalAnima = apriModalAnima;

// ==========================================
// PERSONA (ANTEPRIMA)
// ==========================================
let numPersonaVal = 0;
if (typeof numeroPersona !== 'undefined' && numeroPersona) {
    numPersonaVal = parseInt(String(numeroPersona).split('/')[0], 10);
} else if (window.numeroPersona) {
    numPersonaVal = parseInt(String(window.numeroPersona).split('/')[0], 10);
} else if (typeof datiTesto !== 'undefined' && datiTesto?.persona) {
    numPersonaVal = parseInt(String(datiTesto.persona).split('/')[0], 10);
} else if (document.getElementById('numPersona')?.innerText) {
    numPersonaVal = parseInt(document.getElementById('numPersona').innerText.split('/')[0], 10);
}

if (numPersonaVal && !isNaN(numPersonaVal)) {
    const mappaPersona =
        window.DESTINO_ANIMA?.persona ||
        (window.TESTI_PITAGORA || (typeof TESTI_PITAGORA !== 'undefined' ? TESTI_PITAGORA : null))?.persona;

    const datiPersona = mappaPersona ? (mappaPersona[numPersonaVal] || mappaPersona[String(numPersonaVal)]) : null;

    if (document.getElementById('descPersona') && datiPersona) {
        const nomePersona = datiPersona.nome || "";
        const nomeBrevePersona = nomePersona
            .replace(/\s*\([^)]*\)/g, '')
            .replace(/^Archetipo(?:\s+\d+)?\s*:\s*/i, '')
            .trim();

        document.getElementById('descPersona').innerHTML = `
            <div class="anteprima-card"
                 style="cursor: pointer;"
                 onclick="event.stopPropagation(); if (typeof window.apriModalPersona === 'function') { window.apriModalPersona(${numPersonaVal}); } else if (typeof apriModalPersona === 'function') { apriModalPersona(${numPersonaVal}); } else if (typeof apriApprofondimento === 'function') { apriApprofondimento(this); }">
                <img src="carte/${numPersonaVal}.png" alt="${nomeBrevePersona}" class="img-carta" onerror="this.style.display='none';">
                <div class="card-testi-col">
                    <h4 class="titolo-archetipo">${nomeBrevePersona}</h4>
                </div>
            </div>
        `;
    }
}

// ============================================================================
// NUMERO DELLA PERSONA (FUNZIONE MODALE)
// ============================================================================
function apriModalPersona(numero) {
    const num = parseInt(numero, 10);

    // Priorità assoluta al ramo .persona di DESTINO_ANIMA
    const srcTesti = window.DESTINO_ANIMA || window.TESTI_DESTINO_ANIMA || window.TESTI_PITAGORA;
    const tMap = srcTesti?.persona;
    
    if (!tMap || !tMap[num]) {
        console.warn("Testi Persona non trovati per il numero:", num);
        return;
    }

    const t = tMap[num];
    const nomeArchetipo = t.nome || "";
    const nomeFormattato = (nomeArchetipo || '').replace(/\s*\(/, '<br>(');

    // Contenitori DOM per la modale
    const titoloModale = document.getElementById('modaleTitolo');
    const sottotitoloModale = document.getElementById('modaleSottotitolo');
    const contenutoModale = document.getElementById('modaleContenuto');
    const modaleContainer = document.getElementById('modaleApprofondimento');

    if (titoloModale) titoloModale.innerText = `PERSONA (Come appari) ${num}`;
    if (sottotitoloModale) sottotitoloModale.innerHTML = "";

    // Iniezione del layout adattato per la Persona (Ego / Immagine Pubblica)
    if (contenutoModale) {
        contenutoModale.innerHTML = `
            <div style="text-align: center; margin-bottom: 20px;">
                <img src="carte/${num}.png" alt="${nomeArchetipo}" style="max-width: 130px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.4);" onerror="this.style.display='none';">
            </div>

            <h3 class="archetipo-nome" style="text-align: center; margin-bottom: 15px;">${nomeFormattato}</h3>

            ${t.sottotitolo ? `
            <div style="background: rgba(212, 175, 55, 0.06); border: 1px solid rgba(212, 175, 55, 0.35); border-radius: 8px; padding: 12px; margin-bottom: 15px; text-align: center;">
                <h4 style="color: #d4af37; margin-top: 0; margin-bottom: 6px; font-size: 0.95em; text-transform: uppercase;">PRESENZA E IMPATTO SOCIALE</h4>
                <p style="margin: 0; font-style: italic; color: #d4af37; font-size: 0.95em; line-height: 1.4;">${t.sottotitolo}</p>
            </div>
            ` : ''}

            ${t.introduzione ? `
            <div style="background: rgba(147, 51, 234, 0.15); border: 1px solid rgba(192, 132, 252, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: left;">
                <h4 style="color: #c084fc; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">IMMAGINE ESTERNA E PERCEZIONE</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.introduzione}</p>
            </div>
            ` : ''}

            ${t.opportunita ? `
            <div style="background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(52, 211, 153, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: left;">
                <h4 style="color: #34d399; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">TALENTI E RISORSE DI RELAZIONE</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.opportunita}</p>
            </div>
            ` : ''}

            ${t.sfide ? `
            <div style="background: rgba(185, 28, 28, 0.15); border: 1px solid rgba(239, 68, 68, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: left;">
                <h4 style="color: #f87171; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">BARRIERE DEFENSIVE ED OMBRE</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.sfide}</p>
            </div>
            ` : ''}

            ${t.consigliPratici ? `
            <div style="background: rgba(59, 130, 246, 0.15); border: 1px solid rgba(96, 165, 250, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: left;">
                <h4 style="color: #60a5fa; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">CONSIGLI PER LA COMUNICAZIONE E L'INTEGRAZIONE</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.consigliPratici}</p>
            </div>
            ` : ''}

            ${t.carriera ? `
            <div style="background: rgba(234, 179, 8, 0.12); border: 1px solid rgba(250, 204, 21, 0.35); border-radius: 8px; padding: 15px; text-align: left;">
                <h4 style="color: #facc15; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">AMBITI PROFESSIONALI E RUOLI PUBBLICI</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${t.carriera}</p>
            </div>
            ` : ''}
        `;
    }

    if (modaleContainer) modaleContainer.style.display = 'flex';
}
window.apriModalPersona = apriModalPersona;

function collegaClickCardModale(selectorDesc, getNumero, nomeFunzioneFinestra) {
    const elDesc = document.querySelector(selectorDesc);
    const card = elDesc ? elDesc.closest('.card') : null;
    if (!card) return;

    card.style.cursor = 'pointer';
    card.onclick = function (e) {
        e.stopPropagation();
        const num = getNumero();
        const fn = window[nomeFunzioneFinestra];
        if (num && typeof fn === 'function') {
            fn(num);
        }
    };
}

collegaClickCardModale('#descAnima', () => numAnimaVal, 'apriModalAnima');
collegaClickCardModale('#descPersona', () => numPersonaVal, 'apriModalPersona');
collegaClickCardModale('#descCammino', () => numDestinoVal, 'apriModalDestino');
collegaClickCardModale('#descGiornoPers', () => numGP, 'apriModalGiornoPersonale');




// ============================================================================
// RENDERING ANTEPRIMA NUMERO DELLA QUINTESSENZA
// ============================================================================
let numQuintessenzaVal = 0;

if (window.numeroQuintessenza) {
    numQuintessenzaVal = parseInt(String(window.numeroQuintessenza).split('/')[0], 10);
} else if (document.getElementById('numQuintessenza') && document.getElementById('numQuintessenza').innerText) {
    numQuintessenzaVal = parseInt(document.getElementById('numQuintessenza').innerText.split('/')[0], 10);
} else {
    const dVal = parseInt(String(window.numeroDestino || document.getElementById('numCammino')?.innerText || 0).split('/')[0], 10);
    const ioVal = parseInt(String(window.numeroIo || document.getElementById('numEspressione')?.innerText || 0).split('/')[0], 10);
    const protettiQ = [11, 22, 33, 44, 13, 14, 16, 19];
    if (dVal && ioVal) {
        let somma = dVal + ioVal;
        while (somma > 9 && !protettiQ.includes(somma)) {
            somma = String(somma).split('').reduce((acc, digit) => acc + parseInt(digit, 10), 0);
        }
        numQuintessenzaVal = somma;
    }
}

if (numQuintessenzaVal && !isNaN(numQuintessenzaVal)) {
    window.numeroQuintessenza = numQuintessenzaVal;

    if (document.getElementById('numQuintessenza')) {
        document.getElementById('numQuintessenza').innerText = typeof format === 'function' ? format(numQuintessenzaVal) : numQuintessenzaVal;
    }

    const mappaQuintessenza = window.DESTINO_ANIMA?.quintessenza ||
                              (window.TESTI_PITAGORA || TESTI_PITAGORA)?.quintessenza;

    const datiQuintessenza = mappaQuintessenza ? (mappaQuintessenza[numQuintessenzaVal] || mappaQuintessenza[String(numQuintessenzaVal)]) : null;

    if (document.getElementById('descQuintessenza') && datiQuintessenza) {
        const nomeQuintessenza = datiQuintessenza.nome || "";
        const nomeFormattato = (nomeQuintessenza || '').replace(/\s*\(/, '<br>(');

        document.getElementById('descQuintessenza').innerHTML = `
            <div class="anteprima-card" onclick="event.stopPropagation(); apriModalQuintessenza(${numQuintessenzaVal});" style="cursor:pointer;">
                <img src="carte/${numQuintessenzaVal}.png" alt="${nomeQuintessenza}" class="img-carta" onerror="this.style.display='none';">
                <h4 class="titolo-archetipo">${nomeFormattato}</h4>
                
            </div>
        `;
    }
}

// ============================================================================
// NUMERO DELLA QUINTESSENZA (FUNZIONE MODALE)
// ============================================================================
function apriModalQuintessenza(numero) {
    let num = parseInt(numero, 10);

    if (isNaN(num) || !num) {
        const elNum = document.getElementById('numQuintessenza');
        if (elNum && elNum.innerText.trim() !== "") {
            num = parseInt(elNum.innerText.trim(), 10);
        }
    }

    if (isNaN(num) || !num) return;

    // Calcolo della riduzione (es. 13 -> 4)
    let numRidotto = num;
    if (num > 9 && num !== 11 && num !== 22 && num !== 33 && num !== 44) {
        numRidotto = String(num).split('').reduce((acc, digit) => acc + parseInt(digit, 10), 0);
    }

    const etichettaNumero = (num !== numRidotto) ? `${num}/${numRidotto}` : `${num}`;

    // 1. Dati Quintessenza Composta/Base
    const tQuintessenza = (window.DESTINO_ANIMA?.quintessenza?.[num]) || (window.TESTI_DESTINO_ANIMA?.quintessenza?.[num]);

    // 2. Dati Archetipo Base (recuperati dai testi generali se presente una riduzione)
    const tBase = (num !== numRidotto) ? (window.TESTI_PITAGORA?.[numRidotto] || window.TESTI_PITAGORA?.[String(numRidotto)]) : null;

    if (!tQuintessenza) {
        console.warn("Nessun testo Quintessenza trovato per:", num);
        return;
    }

    const nomeArchetipo = tQuintessenza.nome || "";
    const nomeFormattato = nomeArchetipo.replace(/\s*\(/, '<br>(');

    // DOM Modale
    const titoloModale = document.getElementById('modaleTitolo');
    const sottotitoloModale = document.getElementById('modaleSottotitolo');
    const contenutoModale = document.getElementById('modaleContenuto');
    const modaleContainer = document.getElementById('modaleApprofondimento');

    // CORREZIONE: Usa innerHTML e forza il br prima della parentesi
    if (titoloModale) {
        titoloModale.innerHTML = `QUINTESSENZA<br>(Armonia finale) ${etichettaNumero}`;
    }
    
    if (sottotitoloModale) sottotitoloModale.innerHTML = "";

    if (contenutoModale) {
        let descrizione4 = "";
        if (tBase) {
            descrizione4 = tBase.descrizione || tBase.introduzione || tBase.lezioneKarmica || tBase.sintesi || "";
        }

        // Intestazione pulita per la sezione viola
        const etichettaSezioneViola = (num !== numRidotto) ? `ARCHETIPO DI TRASFORMAZIONE (${num})` : `ARCHETIPO DI CENTRATURA (${num})`;

        contenutoModale.innerHTML = `
            <div style="text-align: center; margin-bottom: 20px;">
                <img src="carte/${num}.png" alt="${nomeArchetipo}" style="max-width: 130px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.4);" onerror="this.src='carte/${numRidotto}.png'; this.onerror=null;">
            </div>

            <h3 class="archetipo-nome" style="text-align: center; margin-bottom: 15px;">${nomeFormattato}</h3>

            ${tQuintessenza.sottotitolo ? `
            <div style="background: rgba(212, 175, 55, 0.06); border: 1px solid rgba(212, 175, 55, 0.35); border-radius: 8px; padding: 12px; margin-bottom: 15px; text-align: center;">
                <h4 style="color: #d4af37; margin-top: 0; margin-bottom: 6px; font-size: 0.95em; text-transform: uppercase;">CENTRO ALCHEMICO ED EQUILIBRIO</h4>
                <p style="margin: 0; font-style: italic; color: #d4af37; font-size: 0.95em; line-height: 1.4;">${tQuintessenza.sottotitolo}</p>
            </div>
            ` : ''}

            <!-- 1. DESCRIZIONE CON INTESTAZIONE PULITA (SENZA NOME E SOTTOTITOLO RIPETUTI) -->
            ${tQuintessenza.introduzione ? `
            <div style="background: rgba(147, 51, 234, 0.15); border: 1px solid rgba(192, 132, 252, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: left;">
                <h4 style="color: #c084fc; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">${etichettaSezioneViola}</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${tQuintessenza.introduzione}</p>
            </div>
            ` : ''}

            <!-- 2. DESCRIZIONE BASE (In caso di numero composto come 13/4) -->
            ${descrizione4 ? `
            <div style="background: rgba(59, 130, 246, 0.15); border: 1px solid rgba(96, 165, 250, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: left;">
                <h4 style="color: #60a5fa; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">FONDAMENTO STRUTTURALE (${numRidotto} - ${tBase?.nome || ''})</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${descrizione4}</p>
            </div>
            ` : ''}

            <!-- DONI ED EQUILIBRIO -->
            ${tQuintessenza.opportunita ? `
            <div style="background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(52, 211, 153, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: left;">
                <h4 style="color: #34d399; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">DONI E POTENZIALE DI INTEGRAZIONE</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${tQuintessenza.opportunita}</p>
            </div>
            ` : ''}

            <!-- SFIDE ED OMBRE -->
            ${tQuintessenza.sfide ? `
            <div style="background: rgba(185, 28, 28, 0.15); border: 1px solid rgba(239, 68, 68, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: left;">
                <h4 style="color: #f87171; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">PUNTI DI DISEQUILIBRIO ED OMBRE</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${tQuintessenza.sfide}</p>
            </div>
            ` : ''}

            <!-- CONSIGLI PRATICI -->
            ${tQuintessenza.consigliPratici ? `
            <div style="background: rgba(234, 179, 8, 0.12); border: 1px solid rgba(250, 204, 21, 0.35); border-radius: 8px; padding: 15px; text-align: left;">
                <h4 style="color: #facc15; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">CHIAVE DI CENTRATURA</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.95em;">${tQuintessenza.consigliPratici}</p>
            </div>
            ` : ''}
        `;
    }

    if (modaleContainer) modaleContainer.style.display = 'flex';
}
window.apriModalQuintessenza = apriModalQuintessenza;

// ============================================================================
// INFLUENZE FONDAMENTALI (TESTO SPECIFICO CENTRATO)
// ============================================================================
function apriModalInfluenze(tipoInfluenza) {
    if (!tipoInfluenza) return;

    let numeroRaw = "";
    if (tipoInfluenza === 'mese') {
        numeroRaw = window.numeroMese || document.getElementById('numCicloForm')?.innerText || document.getElementById('numMese')?.innerText || "";
    } else if (tipoInfluenza === 'giorno') {
        numeroRaw = window.numeroGiorno || document.getElementById('numCicloProd')?.innerText || document.getElementById('numGiorno')?.innerText || "";
    } else if (tipoInfluenza === 'anno') {
        numeroRaw = window.numeroAnno || document.getElementById('numCicloConc')?.innerText || document.getElementById('numAnno')?.innerText || "";
    }

    if (!numeroRaw || numeroRaw.toString().trim() === "") {
        console.warn("Nessun numero trovato per l'influenza:", tipoInfluenza);
        return;
    }

    const numStr = numeroRaw.toString().trim();
    const numPuro = parseInt(numStr.split('/')[0], 10);
    const partiNum = numStr.split('/');
    const numRidotto = partiNum.length > 1 ? parseInt(partiNum[1], 10) : numPuro;

    const etichettaNumero = (numPuro !== numRidotto) ? `${numPuro}/${numRidotto}` : `${numPuro}`;

    const titoliMap = {
        'mese': 'INFLUENZA EMOTIVA<br>(Mese)',
        'giorno': 'INFLUENZA OPERATIVA<br>(Giorno)',
        'anno': 'INFLUENZA GENERAZIONALE<br>(Anno)'
    };

    const tSpecifico = window.INFLUENZE?.[tipoInfluenza]?.[numPuro] || window.INFLUENZE?.[tipoInfluenza]?.[numStr];
    const tArchetipo = window.TESTI_PITAGORA?.[numPuro] || window.TESTI_PITAGORA?.[numRidotto];

    const nomeArchetipo = tSpecifico?.titolo || tArchetipo?.titolo || tArchetipo?.nome || "";
    const nomeFormattato = (nomeArchetipo || '').replace(/\s*\(/, '<br>(');

    const titoloModale = document.getElementById('modaleTitolo');
    const sottotitoloModale = document.getElementById('modaleSottotitolo');
    const contenutoModale = document.getElementById('modaleContenuto');
    const modaleContainer = document.getElementById('modaleApprofondimento');

    if (titoloModale) {
        titoloModale.innerHTML = `${titoliMap[tipoInfluenza] || "INFLUENZA"} ${etichettaNumero}`;
    }

    if (sottotitoloModale) {
        if (typeof introInfluenze !== 'undefined' && introInfluenze[tipoInfluenza]) {
            sottotitoloModale.innerHTML = `<div class="box-intro-influenza">${introInfluenze[tipoInfluenza]}</div>`;
            sottotitoloModale.style.display = 'block';
        } else {
            sottotitoloModale.innerHTML = "";
            sottotitoloModale.style.display = 'none';
        }
    }

    if (contenutoModale) {
        contenutoModale.innerHTML = `
            <!-- IMMAGINE CARTA ARCHETIPO -->
            <div style="text-align: center; margin-bottom: 15px; width: 100%;">
                <img src="carte/${numPuro}.png" alt="${nomeArchetipo}" style="max-width: 120px; width: 100%; height: auto; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.4);" onerror="this.src='carte/${numRidotto}.png'; this.onerror=null;">
            </div>

            <!-- NOME ARCHETIPO -->
            ${nomeFormattato ? `<h3 class="archetipo-nome" style="text-align: center !important; margin-bottom: 15px; color: #16a085; text-transform: uppercase;">${nomeFormattato}</h3>` : ''}

            <!-- 1. ANALISI SPECIFICA DELL'INFLUENZA (Box Turchese - Centrato) -->
            ${tSpecifico ? `
            <div class="box-contenuto" style="background: rgba(22, 160, 133, 0.12); border: 1px solid rgba(22, 160, 133, 0.4); border-radius: 8px; padding: 14px; margin-bottom: 15px; box-sizing: border-box; width: 100%; text-align: center !important;">
                <h4 style="color: #16a085 !important; margin-top: 0; margin-bottom: 10px; font-size: 0.85rem; text-transform: uppercase; text-align: center !important;">ANALISI SPECIFICA DELL'INFLUENZA</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.82rem; color: #e0e0e0; text-align: center !important;">${tSpecifico.testo || tSpecifico.descrizione || tSpecifico}</p>
            </div>
            ` : ''}

            <!-- 2. PROFILO GENERALE ARCHETIPO DALL'ARCHIVIO (Box Viola - Centrato) -->
            ${tArchetipo ? `
            <div class="box-contenuto" style="background: rgba(147, 51, 234, 0.12); border: 1px solid rgba(192, 132, 252, 0.4); border-radius: 8px; padding: 14px; margin-bottom: 15px; box-sizing: border-box; width: 100%; text-align: center !important;">
                <h4 style="color: #c084fc !important; margin-top: 0; margin-bottom: 10px; font-size: 0.85rem; text-transform: uppercase; text-align: center !important;">PROFILO DELL'ARCHETIPO (${etichettaNumero})</h4>
                <p style="margin: 0; line-height: 1.5; font-size: 0.82rem; color: #e0e0e0; text-align: center !important;">${tArchetipo.descrizione || tArchetipo.testo || tArchetipo.sintesi || ''}</p>
            </div>
            ` : ''}
        `;
    }

    if (modaleContainer) modaleContainer.style.display = 'flex';
}

window.apriModalInfluenze = apriModalInfluenze;

// --- 1° CICLO DI REALIZZAZIONE (p1) ---
if (document.getElementById('numCiclo1')) document.getElementById('numCiclo1').innerText = format(p1);
if (document.getElementById('etaCiclo1')) document.getElementById('etaCiclo1').innerText = `Da 0 a ${fineC1} anni`;
if (document.getElementById('descCiclo1')) {
    const anteprima = compilaSchedaSicura(p1);
    const testoEsteso = ottieniTestoEstesoCiclo(p1, 'ciclo1');
    document.getElementById('descCiclo1').innerHTML = anteprima;
    
    const card = document.getElementById('descCiclo1').closest('.card');
    if (card) {
        const vecchio = card.querySelector('.testo-segreto');
        if (vecchio) vecchio.remove();
        card.insertAdjacentHTML('beforeend', `<div class="testo-segreto" style="display:none;">${testoEsteso}</div>`);
    }
}

// --- 2° CICLO DI REALIZZAZIONE (p2) ---
if (document.getElementById('numCiclo2')) document.getElementById('numCiclo2').innerText = format(p2);
if (document.getElementById('etaCiclo2')) document.getElementById('etaCiclo2').innerText = `Da ${fineC1 + 1} a ${fineC2} anni`;
if (document.getElementById('descCiclo2')) {
    const anteprima = compilaSchedaSicura(p2);
    const testoEsteso = ottieniTestoEstesoCiclo(p2, 'ciclo2');
    document.getElementById('descCiclo2').innerHTML = anteprima;
    
    const card = document.getElementById('descCiclo2').closest('.card');
    if (card) {
        const vecchio = card.querySelector('.testo-segreto');
        if (vecchio) vecchio.remove();
        card.insertAdjacentHTML('beforeend', `<div class="testo-segreto" style="display:none;">${testoEsteso}</div>`);
    }
}

// --- 3° CICLO DI REALIZZAZIONE (p3) ---
if (document.getElementById('numCiclo3')) document.getElementById('numCiclo3').innerText = format(p3);
if (document.getElementById('etaCiclo3')) document.getElementById('etaCiclo3').innerText = `Da ${fineC2 + 1} a ${fineC3} anni`;
if (document.getElementById('descCiclo3')) {
    const anteprima = compilaSchedaSicura(p3);
    const testoEsteso = ottieniTestoEstesoCiclo(p3, 'ciclo3');
    document.getElementById('descCiclo3').innerHTML = anteprima;
    
    const card = document.getElementById('descCiclo3').closest('.card');
    if (card) {
        const vecchio = card.querySelector('.testo-segreto');
        if (vecchio) vecchio.remove();
        card.insertAdjacentHTML('beforeend', `<div class="testo-segreto" style="display:none;">${testoEsteso}</div>`);
    }
}

// --- 4° CICLO DI REALIZZAZIONE (p4) ---
if (document.getElementById('numCiclo4')) document.getElementById('numCiclo4').innerText = format(p4);
if (document.getElementById('etaCiclo4')) document.getElementById('etaCiclo4').innerText = `Da ${fineC3 + 1} anni in poi`;
if (document.getElementById('descCiclo4')) {
    const anteprima = compilaSchedaSicura(p4);
    const testoEsteso = ottieniTestoEstesoCiclo(p4, 'ciclo4');
    document.getElementById('descCiclo4').innerHTML = anteprima;
    
    const card = document.getElementById('descCiclo4').closest('.card');
    if (card) {
        const vecchio = card.querySelector('.testo-segreto');
        if (vecchio) vecchio.remove();
        card.insertAdjacentHTML('beforeend', `<div class="testo-segreto" style="display:none;">${testoEsteso}</div>`);
    }
}

function copiaStrutturaOmbraCiclo(idDesc, idEta) {
    const elDesc = document.getElementById(idDesc);
    const elEta = document.getElementById(idEta);
    if (!elDesc || !elEta) return;

    const cardInterna = elDesc.querySelector('.ns-level-container, .card-cliccabile, .anteprima-card');
    const titoloSpan = cardInterna ? cardInterna.querySelector('.info-responso, .titolo-archetipo, h4') : null;
    if (!cardInterna || !titoloSpan) return;

    let testiCol = cardInterna.querySelector('.card-testi-col');
    if (!testiCol) {
        testiCol = document.createElement('div');
        testiCol.className = 'card-testi-col';
        titoloSpan.parentNode.insertBefore(testiCol, titoloSpan);
        testiCol.appendChild(titoloSpan);
    }

    if (elEta.parentElement !== testiCol) {
        testiCol.appendChild(elEta);
    }
}

['1', '2', '3', '4'].forEach(n => {
    copiaStrutturaOmbraCiclo(`descCiclo${n}`, `etaCiclo${n}`);
});

function allineaSottotitoloInfluenza(idDesc) {
    const elDesc = document.getElementById(idDesc);
    if (!elDesc) return;

    const bodyDestra = elDesc.closest('.card-body-destra');
    if (!bodyDestra) return;

    const sottotitolo = bodyDestra.querySelector('.card-sottotitolo');
    if (!sottotitolo) return;

    const cardInterna = elDesc.querySelector('.ns-level-container, .card-cliccabile, .anteprima-card');
    const titoloSpan = cardInterna ? cardInterna.querySelector('.info-responso, .titolo-archetipo, h4') : null;
    if (!cardInterna || !titoloSpan) return;

    let testiCol = cardInterna.querySelector('.card-testi-col');
    if (!testiCol) {
        testiCol = document.createElement('div');
        testiCol.className = 'card-testi-col';
        titoloSpan.parentNode.insertBefore(testiCol, titoloSpan);
        testiCol.appendChild(titoloSpan);
    }

    if (sottotitolo.parentElement !== testiCol) {
        testiCol.appendChild(sottotitolo);
    }
}

['descCicloForm', 'descCicloProd', 'descCicloConc'].forEach(id => {
    allineaSottotitoloInfluenza(id);
});

function ottieniNomeImmagineOmbra(valoreOmbra) {
    const num = parseInt(valoreOmbra, 10);
    return (isNaN(num) || num === 0 || num === 9) ? 'ombra9' : 'ombra' + num;
}

// Mappa diretta per i nomi delle ombre se i database non sono pronti
const nomiOmbreDefault = {
    0: "L'Angelo caduto (L'ombra del Liberatore)",
    1: "Il Ribelle (L'ombra del Guerriero)",
    2: "L'Orfano (L'ombra del Fanciullo)",
    3: "Lo Straniero (L'ombra del Giullare)",
    4: "Il Prigioniero (L'ombra del Costruttore)",
    5: "Il Girovago (L'ombra del Cercatore)",
    6: "Il Martire (L'ombra dell'Angelo Custode)",
    7: "Il Solitario (L'ombra del Saggio)",
    8: "Il Tiranno (L'ombra del Sovrano)",
    9: "L'Angelo caduto (L'ombra del Liberatore)"
};

/**
 * Restituisce il contenuto HTML completo ed esteso per il Modal del Ciclo.
 * Gestisce correttamente percorsi immagini, fallback su base monocifra e numeri karmici/maestri.
 */
function ottieniTestoEstesoCiclo(valoreNumero, chiaveCiclo) {
    try {
        const CARTELLA = 'carte/';

        const tPitagora = window.TESTI_PITAGORA || window.TESTI_CICLI || (typeof TESTI_PITAGORA !== 'undefined' ? TESTI_PITAGORA : null);
        const valStr = String(valoreNumero || '').trim();
        if (!valStr) return compilaSchedaSicura(valoreNumero);

        // Estrazione parti (es. "13/4" -> numOriginale: "13", baseMonocifra: "4")
        let numOriginale = valStr;
        let baseMonocifra = valStr;

        if (valStr.includes('/')) {
            const parti = valStr.split('/');
            numOriginale = parti[0].trim();
            baseMonocifra = parti[1].trim();
        } else {
            numOriginale = valStr;
        }

        // Riduzione ricorsiva fino a ottenere SENPRE una sola cifra (1-9)
        let temp = baseMonocifra;
        while (temp.length > 1 && !['11', '22', '33'].includes(temp)) {
            const somma = temp.split('').reduce((a, b) => parseInt(a || 0, 10) + parseInt(b || 0, 10), 0);
            temp = String(somma);
        }
        baseMonocifra = temp;

        if (!tPitagora) return compilaSchedaSicura(valoreNumero);

        const sorgente = tPitagora.cicli || tPitagora;

        // Cerca l'archetipo nei testi
        let archetipo = sorgente[valStr] || 
                        sorgente[numOriginale] || 
                        sorgente[parseInt(numOriginale, 10)] || 
                        sorgente[baseMonocifra] || 
                        sorgente[parseInt(baseMonocifra, 10)];

        if (!archetipo) return compilaSchedaSicura(valoreNumero);

        // Cerca il blocco del ciclo specifico
        let c = archetipo.cicli ? archetipo.cicli[chiaveCiclo] : null;

        if (!c && numOriginale !== baseMonocifra) {
            const archetipoBase = sorgente[baseMonocifra] || sorgente[parseInt(baseMonocifra, 10)];
            if (archetipoBase && archetipoBase.cicli) {
                c = archetipoBase.cicli[chiaveCiclo];
            }
        }

        if (!c) return compilaSchedaSicura(valoreNumero);

        // Costruzione percorsi immagini
        const srcPrincipale = CARTELLA ? `${CARTELLA}${numOriginale}.png` : `${numOriginale}.png`;
        const srcFallback = CARTELLA ? `${CARTELLA}${baseMonocifra}.png` : `${baseMonocifra}.png`;

        // Formattazione nome Archetipo con a capo automatico prima della parentesi
        const nomeBr = (archetipo.nome || '').replace(/\s*\(/, '<br>(');
        const stringaNumero = valStr.includes('/') ? ` (${valStr})` : '';

        return `
            <div class="modal-ciclo-esteso">
                <div style="margin-bottom: 15px; text-align: center;">
                    <img src="${srcPrincipale}" 
                         onerror="this.onerror=null; this.src='${srcFallback}';" 
                         alt="Carta ${archetipo.nome}" 
                         style="max-width: 130px; height: auto; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.4);">
                </div>

                <h3 class="archetipo-nome" style="text-align: center; margin-bottom: 6px;">
                    Archetipo: ${nomeBr}${stringaNumero}
                </h3>

                ${archetipo.sottotitolo ? `
                <h5 style="text-align: center; color: #d4af37; font-style: italic; margin-top: 0; margin-bottom: 15px; font-size: 0.95em;">
                    ${archetipo.sottotitolo}
                </h5>` : ''}

                <!-- BOX 1: SIGNIFICATO (Blu) -->
                ${archetipo.introduzione ? `
                <div style="background: rgba(30, 58, 138, 0.25); border: 1px solid rgba(59, 130, 246, 0.35); border-radius: 8px; padding: 15px; margin-bottom: 15px; text-align: center;">
                    <h4 style="color: #60a5fa; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase;">SIGNIFICATO</h4>
                    <p style="margin: 0; line-height: 1.5; font-size: 0.95em; color: #e8e3d9;">
                        ${archetipo.introduzione}
                    </p>
                </div>` : ''}

                <!-- BOX 2: LEZIONI E POTENZIALI (Verde) -->
                <div style="background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(52, 211, 153, 0.35); border-radius: 8px; padding: 15px; text-align: left;">
                    <h4 style="color: #34d399; margin-top: 0; margin-bottom: 8px; font-size: 0.95em; text-transform: uppercase; text-align: center;">
                        ${c.titolo || 'Lezioni e Potenziali'}
                    </h4>
                    ${c.lezioni ? `
                    <p style="margin: 0 0 8px 0; line-height: 1.5; font-size: 0.95em; color: #e8e3d9;">
                        <strong>Lezioni:</strong> ${c.lezioni}
                    </p>` : ''}
                    ${c.potenziali ? `
                    <p style="margin: 0; line-height: 1.5; font-size: 0.95em; color: #e8e3d9;">
                        <strong>Potenziali:</strong> ${c.potenziali}
                    </p>` : ''}
                </div>
            </div>
        `;
    } catch (e) {
        console.error("Errore ottieniTestoEstesoCiclo:", e);
        return compilaSchedaSicura(valoreNumero);
    }
}

function estraiEtichettaOmbra(valore) {
    let num = parseInt(valore, 10);
    
    const dbOmbre = window.databaseOmbreMazzo || (typeof databaseOmbreMazzo !== 'undefined' ? databaseOmbreMazzo : null);
    const dbArchetipi = window.databaseArchetipi || (typeof databaseArchetipi !== 'undefined' ? databaseArchetipi : null);

    // 1. Controlla prima se esiste nei database trasversali
    let d = (dbOmbre && (dbOmbre[num] || dbOmbre[valore])) || 
            (dbArchetipi && (dbArchetipi[num] || dbArchetipi[valore])) || null;

    if (d) {
        let nome = d.nome || "";
        let titolo = d.titolo || d.sottotitolo || "";
        
        if (nome && !nome.toLowerCase().includes("ombra")) {
            return titolo ? `${nome} (${titolo})` : nome;
        }
    }

    // 2. Se il database non restituisce un testo valido, usa la mappa predefinita integrata
    return nomiOmbreDefault[num] || `Ombra ${num}`;
}

window.aggiornaGraficaOmbre = function(oGiov, oMat, oPrinc) {
    if (typeof oGiov === 'undefined' || typeof oMat === 'undefined' || typeof oPrinc === 'undefined') {
        return;
    }

    const ombreSetup = [
        { idNum: 'numOmbraGiov', idDesc: 'descOmbraGiov', valore: oGiov },
        { idNum: 'numOmbraMat', idDesc: 'descOmbraMat', valore: oMat },
        { idNum: 'numOmbraPrinc', idDesc: 'descOmbraPrinc', valore: oPrinc }
    ];

    ombreSetup.forEach(ombra => {
        const imgNome = typeof ottieniNomeImmagineOmbra === 'function'
            ? ottieniNomeImmagineOmbra(ombra.valore)
            : `ombra${ombra.valore}`;

        const etichettaCompleta = typeof estraiEtichettaOmbra === 'function'
            ? estraiEtichettaOmbra(ombra.valore)
            : `Ombra ${ombra.valore}`;

        const etichettaPulita = String(etichettaCompleta || "")
            .replace(/^Archetipo(?:\s+\d+)?\s*:\s*/i, "")
            .trim();

        // Separiamo il nome principale dalla parte tra parentesi
        let nomePrincipale = etichettaPulita;
        let sottotitoloParentesi = "";

        if (etichettaPulita.includes('(')) {
            const parti = etichettaPulita.split('(');
            nomePrincipale = parti[0].trim();
            sottotitoloParentesi = `(${parti.slice(1).join('(').trim()}`;
        }

        if (document.getElementById(ombra.idNum)) {
            document.getElementById(ombra.idNum).innerText = ombra.valore;
        }

        const containerDesc = document.getElementById(ombra.idDesc);
        if (containerDesc) {
            containerDesc.innerHTML = `
                <div class="anteprima-card" style="cursor: pointer;">
                    <img src="carte/${imgNome}.png"
                         onerror="this.onerror=null; this.src='carte/ombra9.png';"
                         alt="Ombra ${ombra.valore}"
                         class="img-carta">
                    <div class="card-testi-col">
                        <h4 class="titolo-archetipo">${nomePrincipale}</h4>
                        ${sottotitoloParentesi ? `<div class="card-sottotitolo">${sottotitoloParentesi}</div>` : ''}
                    </div>
                </div>
                <div class="testo-segreto" style="display: none;">
                    <img src="carte/${imgNome}.png"
                         onerror="this.onerror=null; this.src='carte/ombra9.png';"
                         alt="Ombra ${ombra.valore}"
                         class="img-carta-modale">
                    ${typeof compilaSchedaOmbra === 'function' ? compilaSchedaOmbra(ombra.valore) : 'Sfida evolutiva.'}
                </div>
            `;

            containerDesc.onclick = function() {
                const elSegreto = this.querySelector('.testo-segreto');
                if (!elSegreto) return;

                const contenutoModal = elSegreto.innerHTML;

                if (typeof apriModal === 'function') {
                    apriModal(contenutoModal);
                } else if (typeof mostraPopup === 'function') {
                    mostraPopup(contenutoModal);
                } else if (typeof apriApprofondimento === 'function') {
                    apriApprofondimento(this);
                } else {
                    const modalElement = document.getElementById('modalOmbra') ||
                        document.getElementById('modalGenerico') || document.getElementById('modaleApprofondimento');
                    if (modalElement) {
                        const modalBody = modalElement.querySelector('.modal-body') ||
                            document.getElementById('modaleContenuto') || modalElement;
                        modalBody.innerHTML = contenutoModal;
                        modalElement.style.display = 'flex';
                    }
                }
            };
        }
    });
};
// Esecuzione automatica solo se le tre variabili sono già definite all'avvio
if (typeof oGiov !== 'undefined' && typeof oMat !== 'undefined' && typeof oPrinc !== 'undefined') {
    window.aggiornaGraficaOmbre(oGiov, oMat, oPrinc);
}

           testoCopiaGlobale += `Giorno di Nascita Isolato: ${format(giornoIsolato)}\n`;
	   testoCopiaGlobale += `Numero del Destino (Cammino di Vita): ${format(destino)}\n`;
	   testoCopiaGlobale += `--------------------------------------------------\n`;
	   testoCopiaGlobale += `Le 3 Influenze Fondamentali -> Emotiva (Mese): ${format(cForm)} | Operativa (Giorno): ${format(cProd)} | Generazionale (Anno): ${format(cConc)}\n`;
	   testoCopiaGlobale += `Cicli di Realizzazione -> 1°: ${format(p1)} | 2°: ${format(p2)} | 3°: ${format(p3)} | 4°: ${format(p4)}\n`;
	   testoCopiaGlobale += `Ombre Numerologiche   -> Giovinezza: ${oGiov} | Maturità: ${oMat} | Principale: ${oPrinc}\n`;
	   testoCopiaGlobale += `--------------------------------------------------\n`;
	   testoCopiaGlobale += `Anno Personale: ${format(annoPersonale)} | Giorno Personale: ${format(giornoPersonale)}\n`;
            
            if (document.getElementById('bloccoData')) document.getElementById('bloccoData').style.display = 'block';
            haCalcolatoQualcosa = true;
        }
    } else {
        if (document.getElementById('bloccoData')) document.getElementById('bloccoData').style.display = 'none';
    }

  // 4. Calcolo della Quintessenza (preserva 11, 22, 33, 44 e karmici 13, 14, 16, 19)
let quintessenza = "";
if (datiTesto.espressione && destino) {
    const ioNum = parseInt(String(datiTesto.espressione).split('/')[0], 10) || 0;
    const destNum = parseInt(String(destino).split('/')[0], 10) || 0;
    const protettiQ = [11, 22, 33, 44, 13, 14, 16, 19];
    let q = ioNum + destNum;
    while (q > 9 && !protettiQ.includes(q)) {
        q = String(q).split('').reduce((acc, d) => acc + parseInt(d, 10), 0);
    }
    quintessenza = q;
    window.numeroQuintessenza = q;
}

if (quintessenza) {
    if (document.getElementById('numQuintessenza')) {
        document.getElementById('numQuintessenza').innerText = format(quintessenza);
    }
    if (document.getElementById('descQuintessenza')) {
        document.getElementById('descQuintessenza').innerHTML = compilaSchedaSicura(quintessenza);
    }
    if (document.getElementById('sezioneQuintessenza')) {
        document.getElementById('sezioneQuintessenza').style.display = 'block';
    }
    testoCopiaGlobale += `Quintessenza: ${format(quintessenza)} (${estraiNomeArchetipo(quintessenza)})\n`;
} else if (document.getElementById('sezioneQuintessenza')) {
    document.getElementById('sezioneQuintessenza').style.display = 'none';
}

    // 5. SOPRANNOME / FIRMA ALTERNATIVA
    if (soprannome) {
        const soprannomePulito = pulisciTesto(soprannome);
        const datiSoprannome = calcolaStringaNumerica(soprannomePulito);

        if (document.getElementById('numAnimaSop')) document.getElementById('numAnimaSop').innerText = format(datiSoprannome.anima);
        if (document.getElementById('descAnimaSop')) document.getElementById('descAnimaSop').innerHTML = compilaSchedaSicura(datiSoprannome.anima);
        
        if (document.getElementById('numPersonaSop')) document.getElementById('numPersonaSop').innerText = format(datiSoprannome.persona);
        if (document.getElementById('descPersonaSop')) document.getElementById('descPersonaSop').innerHTML = compilaSchedaSicura(datiSoprannome.persona);
        
        if (document.getElementById('numEspressioneSop')) document.getElementById('numEspressioneSop').innerText = format(datiSoprannome.espressione);
        if (document.getElementById('descEspressioneSop')) document.getElementById('descEspressioneSop').innerHTML = compilaSchedaSicura(datiSoprannome.espressione);

        if (document.getElementById('sezioneSoprannome')) document.getElementById('sezioneSoprannome').style.display = 'block';
        
        testoCopiaGlobale += `\nENERGIA ACQUISITA (SOPRANNOME):\n`;
        testoCopiaGlobale += `- Anima Soprannome: ${format(datiSoprannome.anima)}\n`;
        testoCopiaGlobale += `- Persona Soprannome: ${format(datiSoprannome.persona)}\n`;
        testoCopiaGlobale += `- Espressione Soprannome: ${format(datiSoprannome.espressione)}\n`;
        
        haCalcolatoQualcosa = true;
    } else {
        if (document.getElementById('sezioneSoprannome')) document.getElementById('sezioneSoprannome').style.display = 'none';
    }

    // Aggiornamento dello stato visivo globale dei Risultati
    const containerPrincipale = document.querySelector('.container');
    if (haCalcolatoQualcosa) {
        if (document.getElementById('risultati')) document.getElementById('risultati').style.display = 'block';
        if (document.getElementById('btnCopia')) document.getElementById('btnCopia').style.display = 'block';
        if (document.getElementById('btnSalva')) document.getElementById('btnSalva').style.display = 'block';

        // Compila la targa dorata compatta in alto
        const targaNome = document.getElementById('targaNome');
        const targaData = document.getElementById('targaData');
        if (targaNome) targaNome.innerText = `${nome} ${cognome}`.trim() || 'Lettura Numerologica';
        if (targaData) targaData.innerText = dataNascita || '';

        // Attiva la vista compatta (nasconde form/Tetraktys)
        if (containerPrincipale) containerPrincipale.classList.add('risultati-attivi');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
        if (document.getElementById('risultati')) document.getElementById('risultati').style.display = 'none';
        if (containerPrincipale) containerPrincipale.classList.remove('risultati-attivi');
    }
}

/**
 * Funzione globale per copiare negli appunti il testo generato
 */
function copiaMappaInAppunti() {
    if (!testoCopiaGlobale) return;

    navigator.clipboard.writeText(testoCopiaGlobale).then(() => {
        alert("Analisi copiata correttamente negli appunti!");
    }).catch(err => {
        console.error("Errore durante la copia: ", err);
        alert("Impossibile copiare automaticamente. Seleziona il testo manualmente.");
    });
}

// ============================================================================
// REGISTA CENTRALE: MOTORE DI CALCOLO ESCLUSIVO PER COMPATIBILITÀ (SINASTRIA)
// ============================================================================

/**
 * Funzione pura per l'elaborazione numerologica della compatibilità di due persone.
 * Nessuna manipolazione del DOM all'interno di questo blocco.
 * 
 * @param {Object} p1 - Dati persona 1 {nome, cognome, data}
 * @param {Object} p2 - Dati persona 2 {nome, cognome, data}
 * @returns {Object} Risultati formattati e numerici per ciascun livello
 */
// =========================================================================
// TABELLA PERCENTUALI E SINTESI DINAMICHE (UNICA FONTE DI VERITÀ)
// =========================================================================
const tabellaPercentuali = {
  "1-1": { io: 65, anima: 68, destino: 62, sintesi: "Forte lealtà e protezione, ma alto scontro d'ego e competitività." },
  "1-2": { io: 84, anima: 88, destino: 82, sintesi: "Opposti complementari (roccia e acqua); ottima armonia se l'1 è delicato." },
  "1-3": { io: 92, anima: 85, destino: 88, sintesi: "Una delle coppie più felici, solari e stimolanti; attenzione alla testardaggine dell'1." },
  "1-4": { io: 60, anima: 55, destino: 58, sintesi: "Ambizione comune ma stili opposti: rischio/impulso (1) vs routine/cautela (4)." },
  "1-5": { io: 88, anima: 76, destino: 80, sintesi: "Passionale ed eccitante, zero noia; l'orgoglio può rendere esplosivi i litigi." },
  "1-6": { io: 80, anima: 86, destino: 84, sintesi: "Unione adorabile e protettiva; l'1 deve evitare di sottovalutare la dolcezza del 6." },
  "1-7": { io: 75, anima: 58, destino: 68, sintesi: "Forte intesa intellettuale e anticonformista, ma entrambi faticano ad aprire il cuore." },
  "1-8": { io: 62, anima: 56, destino: 66, sintesi: "Due capitani sulla stessa nave; ottimi negli affari, serve compromesso in amore." },
  "1-9": { io: 58, anima: 48, destino: 50, sintesi: "Visioni del mondo opposte (io vs umanità); turbolenta all'inizio, dura se c'è spazio." },
  "2-2": { io: 64, anima: 70, destino: 58, sintesi: "Rara in amore; grande empatia ma rischio di montagne russe emotive e vittimismo." },
  "2-3": { io: 86, anima: 80, destino: 82, sintesi: "Creatività, bellezza e passione; il 3 deve dosare le parole per non ferire il 2." },
  "2-4": { io: 80, anima: 84, destino: 90, sintesi: "Come malta e mattoni: solida, affidabile, ottima per costruire famiglia e lavoro." },
  "2-5": { io: 82, anima: 60, destino: 64, sintesi: "Forte attrazione iniziale, ma il bisogno di libertà del 5 destabilizza il 2." },
  "2-6": { io: 88, anima: 94, destino: 90, sintesi: "Altissima compatibilità affettiva; i due numeri più capaci di amare e prendersi cura." },
  "2-7": { io: 55, anima: 74, destino: 68, sintesi: "Cuore contro mente; inizio faticoso per la chiusura del 7, ma legame duraturo." },
  "2-8": { io: 76, anima: 78, destino: 82, sintesi: "Molto complementari (forza ed empatia); non bisogna dare per scontato l'altro." },
  "2-9": { io: 54, anima: 66, destino: 60, sintesi: "2 scioglie le difese del 9; ottimi in affari, in amore il 9 appare troppo distaccato." },
  "3-3": { io: 92, anima: 74, destino: 76, sintesi: "Eccezione tra numeri uguali: gioia e divertimento, ma tendenza a evitare i problemi." },
  "3-4": { io: 72, anima: 66, destino: 64, sintesi: "Ottimismo contro pragmatismo; equilibrata nei bei momenti, critica nelle difficoltà." },
  "3-5": { io: 94, anima: 76, destino: 84, sintesi: "Eccellente intesa sociale e creativa, ma entrambi tendono a restare in superficie." },
  "3-6": { io: 84, anima: 78, destino: 76, sintesi: "Coppia benvoluta e creativa; il 3 porta leggerezza, il 6 accoglienza e cura." },
  "3-7": { io: 68, anima: 64, destino: 62, sintesi: "O dura due settimane o tutta la vita; il bambino gioioso incontra il saggio eremita." },
  "3-8": { io: 74, anima: 56, destino: 62, sintesi: "Ottimi soci in affari, più difficile in amore per via di priorità e disciplina opposte." },
  "3-9": { io: 86, anima: 88, destino: 90, sintesi: "Alleanza quasi mitica: creatività, tolleranza e grande potenziale di durata." },
  "4-4": { io: 66, anima: 70, destino: 76, sintesi: "Estrema affidabilità e routine condivisa; il rischio è l'eccessiva rigidità." },
  "4-5": { io: 64, anima: 56, destino: 54, sintesi: "Ordine contro caos; forte attrazione degli opposti, ma stili di vita inconciliabili." },
  "4-6": { io: 76, anima: 84, destino: 88, sintesi: "Priorità identiche su casa e famiglia; solide fondamenta se il 4 non è troppo rigido." },
  "4-7": { io: 74, anima: 86, destino: 85, sintesi: "Terra e cielo: coppia quasi perfetta, il 4 dà stabilità e il 7 apre la mente." },
  "4-8": { io: 78, anima: 76, destino: 92, sintesi: "Ingranaggi perfetti per amore e affari; serve solo attenzione a non reprimere l'affetto." },
  "4-9": { io: 50, anima: 54, destino: 52, sintesi: "Realismo contro idealismo; funziona solo mantenendo molta libertà e spazi separati." },
  "5-5": { io: 90, anima: 82, destino: 78, sintesi: "Intesa travolgente, lealtà e libertà; rischio di eccessi senza un freno reciproco." },
  "5-6": { io: 76, anima: 72, destino: 70, sintesi: "Forte attrazione fisica e complementarità, ma la gelosia e i ritmi diversi pesano." },
  "5-7": { io: 84, anima: 88, destino: 86, sintesi: "Una delle migliori combinazioni a lungo termine: stimolo mentale, spirito e libertà." },
  "5-8": { io: 74, anima: 64, destino: 68, sintesi: "Buon equilibrio tra dinamismo e pragmatismo, ma il 5 teme la rigidità dell'8." },
  "5-9": { io: 68, anima: 62, destino: 60, sintesi: "Rara e sorprendente: amano viaggiare e cambiare, ma hanno motivazioni opposte." },
  "6-6": { io: 88, anima: 92, destino: 88, sintesi: "Eccezione armoniosa: devozione totale e cura; attenzione a non soffocarsi a vicenda." },
  "6-7": { io: 60, anima: 68, destino: 66, sintesi: "Rapporto amore-odio: bisogno di rassicurazioni (6) contro bisogno di solitudine (7)." },
  "6-8": { io: 74, anima: 76, destino: 80, sintesi: "Complementari su famiglia e successo materiale, a patto che nessuno prevarichi." },
  "6-9": { io: 90, anima: 94, destino: 92, sintesi: "Tra le migliori coppie in assoluto: compassione, arte, servizio e valori condivisi." },
  "7-7": { io: 76, anima: 90, destino: 82, sintesi: "Anime gemelle sul piano spirituale e mentale; fondamentale rispettare gli spazi soli." },
  "7-8": { io: 56, anima: 52, destino: 50, sintesi: "Estremi opposti dello spettro (spirito vs materia); funziona solo con molta distanza." },
  "7-9": { io: 52, anima: 48, destino: 45, sintesi: "Pochi interessi comuni ma ottimo rispetto della privacy; rischiano vite separate." },
  "8-8": { io: 68, anima: 60, destino: 66, sintesi: "Grande potere e visione comune, ma alto rischio di competizione e scontri di controllo." },
  "8-9": { io: 66, anima: 64, destino: 62, sintesi: "Attrazione degli opposti tra successo materiale e idealismo; il rispetto è la chiave." },
  "9-9": { io: 86, anima: 88, destino: 84, sintesi: "Alleanza potente e indistruttibile basata su ideali condivisi; serve moderazione." },

  // Numeri maestri: 11
  "1-11": { io: 80, anima: 90, destino: 84, sintesi: "Forte attrazione tra azione (1) e ispirazione (11); l'1 deve rispettare l'ipersensibilità dell'11." },
  "2-11": { io: 72, anima: 84, destino: 70, sintesi: "Profondissima empatia e telepatia emotiva, ma rischio di sovraccarico ansioso senza un'ancora pratica." },
  "3-11": { io: 86, anima: 84, destino: 82, sintesi: "Connubio creativo e brillante: il 3 alleggerisce la tensione interiore dell'11." },
  "4-11": { io: 78, anima: 86, destino: 92, sintesi: "Il 4 dà terra e struttura alle visioni elevate dell'11; coppia solida e complementare." },
  "5-11": { io: 80, anima: 68, destino: 68, sintesi: "Stimolo mentale e libertà, ma l'imprevedibilità del 5 destabilizza il sistema nervoso dell'11." },
  "6-11": { io: 86, anima: 95, destino: 90, sintesi: "Armonia altissima: il 6 nutre e protegge l'11, che a sua volta ispira il 6." },
  "7-11": { io: 64, anima: 88, destino: 78, sintesi: "Legame spirituale e filosofico potentissimo; entrambi necessitano di silenzio e solitudine." },
  "8-11": { io: 74, anima: 80, destino: 86, sintesi: "L'8 concretizza sul piano materiale le intuizioni dell'11; ottima alleanza evolutiva." },
  "9-11": { io: 62, anima: 82, destino: 74, sintesi: "Forte connessione ideale e umanitaria, anche se entrambi tendono al distacco terreno." },
  "11-11": { io: 70, anima: 92, destino: 76, sintesi: "Risonanza psichica e spirituale totale; la sfida è restare radicati nella realtà quotidiana." },

  // Numeri maestri: 22
  "1-22": { io: 62, anima: 60, destino: 70, sintesi: "Entrambi ambiziosi e potenti; funzionano bene se dividono i ruoli senza scontrarsi sul comando." },
  "2-22": { io: 80, anima: 86, destino: 90, sintesi: "Il 2 offre supporto emotivo e diplomazia alla grande missione costruttiva del 22." },
  "3-22": { io: 72, anima: 68, destino: 66, sintesi: "Il 3 porta gioia e creatività, ma può sembrare troppo dispersivo rispetto agli standard del 22." },
  "4-22": { io: 70, anima: 76, destino: 86, sintesi: "Sintonia operativa straordinaria; devono solo evitare di vivere esclusivamente per il dovere." },
  "5-22": { io: 62, anima: 58, destino: 56, sintesi: "Grande attrazione iniziale, ma il caos del 5 si scontra con il rigore progettuale del 22." },
  "6-22": { io: 78, anima: 88, destino: 92, sintesi: "Unione eccellente per costruire famiglia, progetti sociali e stabilità duratura." },
  "7-22": { io: 74, anima: 88, destino: 88, sintesi: "Mente superiore (7) e realizzazione pratica (22): insieme trasformano grandi idee in realtà." },
  "8-22": { io: 80, anima: 78, destino: 95, sintesi: "La coppia più potente sul piano della realizzazione materiale, imprenditoriale e di leadership." },
  "9-22": { io: 58, anima: 68, destino: 72, sintesi: "Condividono l'impatto su larga scala (il 9 per ideale, il 22 per costruzione), ma hanno tempi diversi." },
  "11-22": { io: 74, anima: 90, destino: 94, sintesi: "Sinergia maestra classica: l'11 sogna e intuisce, il 22 progetta e realizza." },
  "22-22": { io: 68, anima: 78, destino: 88, sintesi: "Potenziale enorme di costruzione condivisa, ma alta pressione e rischio di manie di controllo." },

  // Numeri maestri: 33
  "1-33": { io: 78, anima: 86, destino: 84, sintesi: "L'1 protegge il 33 dal farsi carico dei pesi di tutto il mondo; ottimo equilibrio tra forza e cura." },
  "2-33": { io: 86, anima: 95, destino: 90, sintesi: "Dolcezza, ascolto e dedizione assoluta; devono solo evitare la codipendenza emotiva." },
  "3-33": { io: 88, anima: 84, destino: 82, sintesi: "Grande intesa espressiva e creativa: il 33 ispira e guida, il 3 diffonde gioia." },
  "4-33": { io: 76, anima: 84, destino: 88, sintesi: "Il 4 aiuta il 33 a mettere confini sani e a concretizzare la sua vocazione d'aiuto." },
  "5-33": { io: 74, anima: 72, destino: 70, sintesi: "Forte magnetismo e scambio di crescita, ma il 33 cerca radici mentre il 5 vuole volare." },
  "6-33": { io: 88, anima: 94, destino: 90, sintesi: "Armonia naturale e valori identici su amore, famiglia e dedizione al prossimo." },
  "7-33": { io: 64, anima: 78, destino: 74, sintesi: "Il 33 comprende la profondità spirituale del 7 meglio del 6 base, rispettandone il silenzio." },
  "8-33": { io: 74, anima: 78, destino: 84, sintesi: "L'8 fornisce le risorse e il potere per sostenere le opere e la visione altruistica del 33." },
  "9-33": { io: 90, anima: 96, destino: 94, sintesi: "Alleanza spirituale e umanitaria al vertice: stesso cuore rivolto al bene collettivo." },
  "11-33": { io: 84, anima: 95, destino: 90, sintesi: "Connessione animica altissima tra intuizione spirituale (11) e amore incondizionato (33)." },
  "22-33": { io: 78, anima: 90, destino: 94, sintesi: "Il 22 crea la struttura concreta attraverso cui il 33 può aiutare e guarire su larga scala." },
  "33-33": { io: 84, anima: 94, destino: 88, sintesi: "Devozione reciproca totale; la sfida principale è non dimenticare i propri bisogni individuali." },

  // Numeri maestri: 44
  "1-44": { io: 62, anima: 60, destino: 72, sintesi: "Due forze dominanti; funzionano se uniscono le energie verso un grande obiettivo esterno." },
  "2-44": { io: 78, anima: 82, destino: 84, sintesi: "L'intuito del 2 ammorbidisce l'intensità del 44, offrendo un porto emotivo sicuro." },
  "3-44": { io: 74, anima: 60, destino: 66, sintesi: "Visione e creatività stimolanti, ma ritmi e senso della responsabilità molto distanti." },
  "4-44": { io: 80, anima: 80, destino: 94, sintesi: "Straordinaria solidità strutturale: il 4 gestisce il dettaglio, il 44 la visione strategica." },
  "5-44": { io: 72, anima: 66, destino: 70, sintesi: "Dinamismo e coraggio nel rischio, ma il 5 teme di essere incasellato dalla disciplina del 44." },
  "6-44": { io: 76, anima: 80, destino: 84, sintesi: "Il 6 porta calore umano e cura nella sfera privata del 44, bilanciandone l'ambizione." },
  "7-44": { io: 60, anima: 68, destino: 64, sintesi: "Entrambi profondi (spirito vs padronanza materiale), ma necessitano di ampi spazi autonomi." },
  "8-44": { io: 70, anima: 66, destino: 80, sintesi: "Grande sintonia su potere e realizzazione, ma alto rischio di competizione per il controllo." },
  "9-44": { io: 68, anima: 74, destino: 76, sintesi: "L'idealismo del 9 incontra la capacità del 44 di manifestare cambiamenti reali nel mondo." },
  "11-44": { io: 72, anima: 82, destino: 86, sintesi: "Ponte tra cielo e terra: l'11 canalizza la visione, il 44 la radica con forza nella materia." },
  "22-44": { io: 76, anima: 82, destino: 95, sintesi: "Due architetti della realtà: capacità quasi illimitata di costruire progetti duraturi insieme." },
  "33-44": { io: 78, anima: 86, destino: 90, sintesi: "Unione potente tra compassione (33) e potere realizzativo (44) al servizio degli altri." },
  "44-44": { io: 68, anima: 72, destino: 84, sintesi: "Intensità fuori dal comune e grande forza d'impatto; serve umiltà per non scontrarsi sull'ego." }
};

function riduciPerTabella(n) {
  const maestri = [11, 22, 33, 44];
  let num = Math.abs(parseInt(n, 10));
  if (isNaN(num) || num === 0) return 0;
  while (num > 9 && !maestri.includes(num)) {
    num = num.toString().split('').reduce((acc, d) => acc + parseInt(d, 10), 0);
  }
  return num;
}

function getDatiPercentuale(n1, n2, tipo = 'io') {
  if (!n1 || !n2) return { perc: 0, sintesi: "" };
  const r1 = riduciPerTabella(n1);
  const r2 = riduciPerTabella(n2);
  if (!r1 || !r2) return { perc: 0, sintesi: "" };
  const chiave = `${Math.min(r1, r2)}-${Math.max(r1, r2)}`;
  const voce = tabellaPercentuali[chiave];
  if (!voce) {
    return { perc: 75, sintesi: "Dinamica in evoluzione da esplorare nel quotidiano." };
  }
  const chiaveTipo = ['io', 'anima', 'destino'].includes(tipo) ? tipo : 'io';
  return {
    perc: voce[chiaveTipo] ?? voce.io,
    sintesi: voce.sintesi
  };
}

function calcolaCompatibilitaEsclusiva(p1, p2) {
    function formatLocale(num) {
        if (!num) return "-";
        if ([11, 22, 33, 13, 14, 16, 19].includes(num)) return `${num}/${riduciMonocifraStretta(num)}`;
        return num;
    }

    // Estrazione dinamica del nome dell'Archetipo dal database centralizzato
    function getArchetipo(num) {
        if (!num) return "Archetipo";
        let base = riduciMonocifraStretta(num);
        return (window.databaseArchetipi[num] || window.databaseArchetipi[base] || { nome: "Archetipo" }).nome;
    }

    // Funzione interna per il calcolo lineare del destino da stringa GG/MM/AAAA
    function calcolaDestinoDato(dataStr) {
        if (!dataStr || dataStr.length !== 10) return 0;
        const cifre = dataStr.replace(/[^0-9]/g, '');
        let somma = 0;
        for (let i = 0; i < cifre.length; i++) {
            somma += parseInt(cifre[i], 10);
        }
        return riduciNumero(somma, true);
    }

    let report = {
        io: { calcolabile: false, p1Val: "-", p2Val: "-", p1Arch: "", p2Arch: "", p1Num: 0, p2Num: 0 },
        anima: { calcolabile: false, p1Val: "-", p2Val: "-", p1Arch: "", p2Arch: "", p1Num: 0, p2Num: 0 },
        destino: { calcolabile: false, p1Val: "-", p2Val: "-", p1Arch: "", p2Arch: "", p1Num: 0, p2Num: 0 }
    };

    // 1. Calcolo Livello Io e Anima (da Nome Completo)
    if ((p1.nome || p1.cognome) && (p2.nome || p2.cognome)) {
        const d1 = calcolaStringaNumerica(`${p1.nome} ${p1.cognome}`);
        const d2 = calcolaStringaNumerica(`${p2.nome} ${p2.cognome}`);

        report.io = {
            calcolabile: true,
            p1Val: formatLocale(d1.espressione),
            p2Val: formatLocale(d2.espressione),
            p1Arch: getArchetipo(d1.espressione),
            p2Arch: getArchetipo(d2.espressione),
            p1Num: d1.espressione,
            p2Num: d2.espressione
        };

        report.anima = {
            calcolabile: true,
            p1Val: formatLocale(d1.anima),
            p2Val: formatLocale(d2.anima),
            p1Arch: getArchetipo(d1.anima),
            p2Arch: getArchetipo(d2.anima),
            p1Num: d1.anima,
            p2Num: d2.anima
        };
    }

    // 2. Calcolo Livello Destino (da Data di Nascita)
    if (p1.data && p2.data && p1.data.length === 10 && p2.data.length === 10) {
        const dest1 = calcolaDestinoDato(p1.data);
        const dest2 = calcolaDestinoDato(p2.data);

        report.destino = {
            calcolabile: true,
            p1Val: formatLocale(dest1),
            p2Val: formatLocale(dest2),
            p1Arch: getArchetipo(dest1),
            p2Arch: getArchetipo(dest2),
            p1Num: dest1,
            p2Num: dest2
        };
    }

    return report;
}

// ============================================================================
// ESPOSIZIONE DELLE FUNZIONI A LIVELLO GLOBALE
// ============================================================================
window.formattaEValidaData = formattaEValidaData;
window.riduciNumero = riduciNumero;
window.riduciMonocifraStretta = riduciMonocifraStretta;
window.pulisciTesto = pulisciTesto;
window.calcolaStringaNumerica = calcolaStringaNumerica;
window.eseguiCalcoloCompleto = eseguiCalcoloCompleto;
window.copiaMappaInAppunti = copiaMappaInAppunti;
window.calcolaCompatibilitaEsclusiva = calcolaCompatibilitaEsclusiva;
window.tabellaPercentuali = tabellaPercentuali;
window.riduciPerTabella = riduciPerTabella;
window.getDatiPercentuale = getDatiPercentuale;

// ============================================================================
// CALCOLI E DIZIONARI PER RELAZIONI KARMICHE (CON ESPANSIONI)
// ============================================================================

/**
 * Riduce un numero preservando Karmici (13,14,16,19) e Maestri (11,22)
 */
function riduciNumeroKarmico(num) {
  let n = parseInt(num, 10);
  if (isNaN(n) || n === 0) return 0;
  while (n > 9 && ![11, 22, 13, 14, 16, 19].includes(n)) {
    n = String(n).split('').reduce((sum, d) => sum + parseInt(d, 10), 0);
  }
  return n;
}

/**
 * Riduce in singola cifra o numero maestro (11, 22)
 */
function riduciInSingolaOCifraMaestra(num) {
  let n = parseInt(num, 10);
  if (isNaN(n) || n === 0) return 0;
  while (n > 9 && ![11, 22].includes(n)) {
    n = String(n).split('').reduce((sum, d) => sum + parseInt(d, 10), 0);
  }
  return n;
}

/**
 * Calcola il Destino mantenendo i numeri karmici e maestri
 */
function calcolaDestino(dataStr) {
  let cifre = dataStr.replace(/\D/g, '');
  if (cifre.length < 8) return 0;
  let somma = cifre.split('').reduce((acc, val) => acc + parseInt(val, 10), 0);
  return riduciNumeroKarmico(somma);
}

/**
 * Metodo 4: Numero di Ciclo/Vita della Relazione
 * Somma tutti i numeri di entrambe le date di nascita
 */
function calcolaCicloRelazione(dataA, dataB) {
  let cifreA = dataA.replace(/\D/g, '');
  let cifreB = dataB.replace(/\D/g, '');
  let sommaA = cifreA.split('').reduce((acc, v) => acc + parseInt(v, 10), 0);
  let sommaB = cifreB.split('').reduce((acc, v) => acc + parseInt(v, 10), 0);
  
  let sommaTotale = sommaA + sommaB;
  return riduciNumeroKarmico(sommaTotale);
}

// Significati generali per il numero di Destino della coppia
const DESCRIZIONI_LEGAME = {
  13: {
    titolo: "Karma del Lavoro e della Fatica Condivisa",
    badge: "Legame Karmico Attivo",
    badgeClass: "badge-karmic",
    testo: "Questa relazione raramente segue percorsi semplici. Le difficoltà che emergono non sono punizioni, ma occasioni per costruire fondamenta solide attraverso costanza, responsabilità e collaborazione. La coppia può attraversare periodi in cui tutto sembra richiedere più impegno del previsto, ma proprio questa fatica diventa lo strumento per sviluppare fiducia reciproca e maturità. Quando entrambi imparano a sostenersi invece di accusarsi, il legame acquista una forza capace di resistere anche alle prove più impegnative.",
    chiave: "La vostra forza nasce da ciò che scegliete di costruire insieme."
  },

  14: {
    titolo: "Karma di Libertà, Dipendenza e Confini",
    badge: "Legame Karmico Attivo",
    badgeClass: "badge-karmic",
    testo: "L'incontro porta spesso a vivere un delicato equilibrio tra vicinanza e bisogno di autonomia. Possono alternarsi momenti di intensa unione e fasi di distanza, creando dinamiche di 'tira e molla'. La lezione consiste nell'imparare che amare non significa possedere né rinunciare alla propria individualità. Quando ciascuno rispetta i confini dell'altro senza alimentare controllo o dipendenza emotiva, la relazione diventa uno spazio di crescita e libertà condivisa.",
    chiave: "Amarsi significa lasciare spazio anche al respiro dell'altro."
  },

  16: {
    titolo: "Karma del Crollo dell'Ego e Risveglio",
    badge: "Legame Karmico Attivo",
    badgeClass: "badge-karmic",
    testo: "Questo è uno dei legami più trasformativi della numerologia. L'incontro tende a mettere in discussione convinzioni profonde, aspettative e immagini costruite su sé stessi o sull'altro. Le crisi possono apparire improvvise, ma hanno lo scopo di eliminare ciò che non è autentico. Se affrontate con consapevolezza, diventano il punto di partenza per una relazione più sincera, fondata sull'umiltà, sulla verità e su una maggiore maturità spirituale.",
    chiave: "Ogni crisi può diventare una porta verso una relazione più autentica."
  },

  19: {
    titolo: "Karma di Potere, Autonomia e Identità",
    badge: "Legame Karmico Attivo",
    badgeClass: "badge-karmic",
    testo: "Questa relazione porta in primo piano il rapporto con il potere personale e con l'indipendenza. Possono emergere competizione, bisogno di affermarsi o difficoltà nel chiedere aiuto. Il vero insegnamento consiste nel riconoscere il valore di sé senza oscurare quello dell'altro. Quando entrambi imparano a collaborare anziché competere, il legame diventa una scuola di rispetto reciproco, forza interiore e autentica autonomia.",
    chiave: "Due luci brillano di più quando nessuna cerca di spegnere l'altra."
  },

  11: {
    titolo: "Legame Evolutivo Spirituale",
    badge: "Legame Spirituale",
    badgeClass: "badge-spiritual",
    testo: "L'incontro risveglia sensibilità, intuizione e una forte percezione di avere qualcosa di importante da condividere. È una relazione che spesso genera ispirazione reciproca e stimola un percorso di crescita interiore. Proprio per la sua intensità può però favorire idealizzazioni o aspettative elevate. Coltivando dialogo, autenticità e concretezza, questo legame diventa una preziosa occasione di evoluzione sia personale che spirituale.",
    chiave: "Ascoltate l'intuizione, ma lasciate che sia il dialogo a guidare il cammino."
  },

  22: {
    titolo: "Legame di Costruzione Destinica",
    badge: "Legame Destinico",
    badgeClass: "badge-spiritual",
    testo: "Questa relazione possiede un forte potenziale costruttivo. Insieme è possibile dare forma a progetti importanti, creare una famiglia, sviluppare un'attività o lasciare un'impronta significativa nella vita degli altri. Il rischio è trasformare il rapporto in un insieme di doveri e responsabilità, dimenticando il lato emotivo. Quando cuore e concretezza procedono nella stessa direzione, la coppia può realizzare risultati di grande valore.",
    chiave: "I sogni diventano destino quando vengono costruiti giorno dopo giorno."
  },

  6: {
    titolo: "Responsabilità e Cura Reciproca",
    badge: "Karma di Riequilibrio",
    badgeClass: "badge-soft",
    testo: "Questo legame invita a sperimentare il valore dell'accoglienza, della protezione e della responsabilità reciproca. La relazione tende a creare un forte senso di famiglia e di sostegno, ma può anche portare uno dei due partner a sacrificare eccessivamente i propri bisogni. La vera armonia nasce quando il prendersi cura dell'altro non significa dimenticare sé stessi, ma trovare un equilibrio tra dare e ricevere.",
    chiave: "Prendersi cura dell'altro è prezioso, ma ricordate di nutrire anche voi stessi."
  },

  7: {
    titolo: "Legame Karmico Spirituale e Ricerca di Solitudine Condivisa",
    badge: "Legame Spirituale",
    badgeClass: "badge-spiritual",
    testo: "Questa relazione spinge entrambi a guardarsi dentro e a porsi domande profonde sul senso della vita e del legame stesso. Spesso l'incontro avviene per sviluppare una maggiore consapevolezza o per superare schemi mentali ed illusioni. È una connessione che richiede spazio, rispetto per i momenti di introspezione e un ascolto privo di giudizio. Il rischio principale è la chiusura o la difficoltà nell'esprimere le proprie emozioni, creando distanze inaspettate. Quando l'analisi lascia il posto alla fiducia autentica, la coppia diventa un rifugio di saggezza, intesa intellettuale e profonda sintonia spirituale.",
    chiave: "Cercare insieme la verità significa rispettare anche i silenzi dell'altro."
  },

  8: {
    titolo: "Legame di Potere ed Equilibrio",
    badge: "Test di Maturità",
    badgeClass: "badge-soft",
    testo: "Questa relazione mette alla prova il modo in cui entrambi gestiscono forza, ambizione e responsabilità. Possono emergere differenze nella gestione del denaro, del lavoro o delle decisioni importanti. Ogni confronto rappresenta un'opportunità per imparare il rispetto reciproco e la collaborazione. Quando il desiderio di prevalere lascia spazio alla fiducia, il rapporto sviluppa stabilità, solidità e una notevole capacità di affrontare insieme le sfide della vita.",
    chiave: "Il vero potere di una coppia nasce dall'equilibrio, non dal controllo."
  },

  9: {
    titolo: "Chiusura di un Ciclo Karmico e Compimento",
    badge: "Legame Karmico Attivo",
    badgeClass: "badge-karmic",
    testo: "L'incontro rappresenta il punto di arrivo di un lungo percorso evolutivo intrapreso dalle due anime. È un legame caratterizzato da un'intensa empatia, senso di compassione e spesso dalla sensazione di conoscersi da sempre. La lezione principale consiste nel saper lasciare andare vecchi risentimenti, schemi del passato o aspettative egoiche per completare un'antica promessa. Questa relazione invita a vivere un amore universale e disinteressato; quando si impara a non trattenere ma a donare con generosità, il legame offre una sensazione di profonda liberazione, guarigione interiore e compimento spirituale.",
    chiave: "La vera unione si compie quando si impara ad amare senza trattenere."
  }
};

// Significati per il Ciclo della Relazione (Metodo 4)
const DESCRIZIONI_CICLO = {
  7: "Ogni relazione attraversa momenti di silenzio. È proprio lì che l'anima impara ad ascoltare ciò che le parole non riescono a raccontare. Quando il cuore smette di cercare risposte immediate, la saggezza inizia lentamente a rivelarsi.",
  9: "Nessun incontro è davvero casuale. Alcune persone arrivano per chiudere capitoli rimasti aperti, altre per insegnarci il valore del perdono. Lasciare andare ciò che ha compiuto il proprio percorso non significa perdere qualcosa, ma creare lo spazio necessario perché possa nascere un nuovo inizio.",
  14: "La libertà non separa due anime autentiche, le rende capaci di incontrarsi ogni giorno per scelta. Quando il rispetto sostituisce il controllo, la relazione smette di essere una prigione e diventa un luogo in cui entrambi possono continuare a crescere.",
  16: "Ogni certezza che crolla lascia intravedere un orizzonte più ampio. Le relazioni più trasformative non arrivano per distruggere ciò che siamo, ma per liberarci da ciò che non ci appartiene più. Nel coraggio di accogliere il cambiamento nasce una nuova consapevolezza.",
  13: "Le grandi costruzioni non nascono dall'impeto di un giorno, ma dalla pazienza di chi posa un mattone dopo l'altro. Così anche una relazione diventa solida quando ogni difficoltà viene trasformata in un'occasione per crescere insieme.",
  11: "Quando due anime si riconoscono, non sempre servono molte parole. L'intuizione illumina il cammino, ma è la sincerità a renderlo stabile. Ogni ispirazione trova il suo valore solo quando riesce a trasformarsi in gesti concreti.",
  22: "Ogni sogno ha bisogno di mani che lo costruiscano e di cuori che continuino a crederci. Le relazioni destinate a lasciare un segno sono quelle che riescono a trasformare un ideale condiviso in una realtà vissuta, giorno dopo giorno.",
  6: "L'amore più autentico non nasce dal sacrificio, ma dall'equilibrio. Chi si prende cura dell'altro senza dimenticare sé stesso alimenta una fiamma che continua a riscaldare entrambi nel tempo.",
  8: "Il vero potere non consiste nell'avere ragione, ma nel saper creare armonia anche nelle differenze. Quando due persone imparano a mettere la propria forza al servizio della relazione, ogni sfida diventa una possibilità di crescita condivisa.",
  19: "La luce di una persona non diminuisce quella dell'altra. Due anime evolvono davvero quando imparano a brillare insieme, senza competere, senza nascondersi e senza temere il valore reciproco."
};


/**
 * Funzione principale esecutiva
 */
/**
 * Helper universale per estrarre il valore numerico da Anima/Io/Destino
 */
function estraiNumeroPuro(valore) {
  if (valore === null || valore === undefined) return null;
  
  // Se la funzione calcolaAnima/calcolaIo restituisce un oggetto (es. { numero: 5 } o { ridotto: 5 })
  if (typeof valore === 'object') {
    valore = valore.numero || valore.ridotto || valore.valore || Object.values(valore)[0];
  }

  // Se è già un numero o una stringa numerica
  let n = parseInt(valore, 10);
  if (isNaN(n) || n === 0) return null;

  // Riduzione a cifra singola o numero maestro (11, 22) / karmico
  while (n > 9 && ![11, 22, 33, 44, 13, 14, 16, 19].includes(n)) {
    n = String(n).split('').reduce((sum, d) => sum + parseInt(d, 10), 0);
  }
  return n;
}

/**
 * Funzione autonoma che calcola Destino, Anima e Io direttamente
 */
function validaECalcolaRelazioneKarmica() {
  // 1. Lettura dei campi HTML
  const nomeAInput = document.getElementById('nomeA')?.value.trim() || '';
  const cognomeAInput = document.getElementById('cognomeA')?.value.trim() || '';
  const nomeBInput = document.getElementById('nomeB')?.value.trim() || '';
  const cognomeBInput = document.getElementById('cognomeB')?.value.trim() || '';

  const nomeCompletoA = `${nomeAInput} ${cognomeAInput}`.trim();
  const nomeCompletoB = `${nomeBInput} ${cognomeBInput}`.trim();

  const dataA = document.getElementById('dataA')?.value.trim();
  const dataB = document.getElementById('dataB')?.value.trim();

  if (!dataA || dataA.length < 10 || !dataB || dataB.length < 10) {
    alert("Inserisci entrambe le date di nascita nel formato completo GG/MM/AAAA.");
    return;
  }

  // --- CALCOLATORE PITAGORICO INTERNO (Anima e Io) ---
  const MAPPATURA_LETTERE = {
    A:1, J:1, S:1,  B:2, K:2, T:2,  C:3, L:3, U:3,
    D:4, M:4, V:4,  E:5, N:5, W:5,  F:6, O:6, X:6,
    G:7, P:7, Y:7,  H:8, Q:8, Z:8,  I:9, R:9
  };
  const VOCALI = ['A', 'E', 'I', 'O', 'U'];

function calcolaAnimaEIoDiretto(testoCompleto) {
    if (!testoCompleto) return { anima: null, io: null, persona: null };
    
    let sommaAnima = 0;   // Vocali
    let sommaPersona = 0; // Consonanti (Ciò che attualmente chiamavi sommaIo)
    let sommaIo = 0;      // Vocali + Consonanti (Nome Completo)

    const pulito = testoCompleto.toUpperCase().replace(/[^A-Z]/g, '');

    for (let char of pulito) {
      const val = MAPPATURA_LETTERE[char] || 0;
      sommaIo += val; // L'IO è la somma totale di TUTTE le lettere (Vocali + Consonanti)

      if (VOCALI.includes(char)) {
        sommaAnima += val; // L'ANIMA è la somma delle sole vocali
      } else {
        sommaPersona += val; // LA PERSONA è la somma delle sole consonanti
      }
    }

    const riduci = (n) => {
      if (!n) return null;
      while (n > 9 && ![11, 22, 33].includes(n)) {
        n = String(n).split('').reduce((a, b) => a + parseInt(b, 10), 0);
      }
      return n;
    };

    return {
      anima: riduci(sommaAnima),
      persona: riduci(sommaPersona), // Mantenuto separato per chiarezza
      io: riduci(sommaIo)             // ORA L'IO RITORNA IL VALORE REALE (11/2 per Chiara, 7 per Davide)!
    };
  }

  // Calcolo dei valori per Persona A e Persona B
  const calcoliA = calcolaAnimaEIoDiretto(nomeCompletoA);
  const calcoliB = calcolaAnimaEIoDiretto(nomeCompletoB);

  const animaA = calcoliA.anima;
  const ioA = calcoliA.io;
  const animaB = calcoliB.anima;
  const ioB = calcoliB.io;

  const destinoA = estraiNumeroPuro(calcolaDestino(dataA));
  const destinoB = estraiNumeroPuro(calcolaDestino(dataB));

  console.log("--- NUOVO CALCOLO AUTONOMO ---");
  console.log(`Persona A (${nomeCompletoA}): Destino=${destinoA}, Anima=${animaA}, Io=${ioA}`);
  console.log(`Persona B (${nomeCompletoB}): Destino=${destinoB}, Anima=${animaB}, Io=${ioB}`);

// ==========================================================================
  // CALCOLO E RENDERING INTEGRATO (Con priorità personalizzata sui numeri)
  // ==========================================================================
  const sommaDestini = (destinoA || 0) + (destinoB || 0);
  const sommaAnime = (animaA || 0) + (animaB || 0);
  const sommaIo = (ioA || 0) + (ioB || 0);

  // Calcolo dei cicli specifici
  const cicloDestino = calcolaCicloRelazione(dataA, dataB);
  const cicloAnima = riduciNumeroKarmico(sommaAnime);
  const cicloIo = riduciNumeroKarmico(sommaIo);

  // Funzione per calcolare il livello di priorità di un numero
  const calcolaPesoPriorita = (numero) => {
    const num = Number(numero);
    if ([13, 14, 16, 19].includes(num)) return 1; // 1°: Karmici
    if ([11, 22, 33].includes(num)) return 2;     // 2°: Maestri
    if ([6, 7, 8, 9].includes(num)) return 3;     // 3°: 6, 7, 8, 9
    return 4;                                     // 4°: Tutti gli altri
  };

  const costruisciDatiSezione = (sommaImpronta, numCiclo, etichetta, prioritaBase) => {
    // Gestione Impronta
    let numImp = riduciNumeroKarmico(sommaImpronta);
    if (!DESCRIZIONI_LEGAME[numImp]) {
      numImp = riduciInSingolaOCifraMaestra(numImp);
    }
    const infoImp = DESCRIZIONI_LEGAME[numImp] || {
      titolo: "Incontro di Affinità",
      badge: "Legame di Esperienza",
      badgeClass: "badge-soft",
      testo: "Questa combinazione rappresenta un percorso di apprendimento libero da pesi o debiti del passato."
    };

    // Gestione Ciclo
    let numCic = DESCRIZIONI_CICLO[numCiclo] ? numCiclo : riduciInSingolaOCifraMaestra(numCiclo);
    const descCic = DESCRIZIONI_CICLO[numCic] || `Numero di ciclo ${numCic}: definisce la frequenza evolutiva generale lungo il percorso comune della coppia.`;

    // Assegnazione del peso di priorità in base al numero dell'Impronta
    const peso = calcolaPesoPriorita(numImp);

    return {
      etichetta,
      impronta: { numero: numImp, ...infoImp },
      ciclo: { numero: numCic, testo: descCic },
      peso,
      prioritaBase // Preserva l'ordine naturale (Destino -> Anima -> Io) in caso di pari peso
    };
  };

  let sezioni = [
    costruisciDatiSezione(sommaDestini, cicloDestino, "DESTINO (Cammino Comune)", 1),
    costruisciDatiSezione(sommaAnime, cicloAnima, "ANIMA (Affinità Profonda)", 2),
    costruisciDatiSezione(sommaIo, cicloIo, "IO (Espressione e Azione)", 3)
  ];

  // ORDINAMENTO GERARCHICO RIGIDO
  sezioni.sort((a, b) => {
    if (a.peso !== b.peso) {
      return a.peso - b.peso; // Ordina prima per fascia di importanza (1, poi 2, poi 3, poi 4)
    }
    return a.prioritaBase - b.prioritaBase; // A parità di fascia, mantiene l'ordine Destino -> Anima -> Io
  });

  // Nasconde la card originaria del ciclo per evitare duplicati
  const elCiclo = document.getElementById('numeroCiclo');
  const cardCicloOriginale = elCiclo ? elCiclo.closest('.card') : null;
  if (cardCicloOriginale) {
    cardCicloOriginale.style.display = 'none';
  }

  // Cerca il contenitore dove inserire le card (o lo crea se non esiste)
  let contenitoreSintesi = document.getElementById('contenitoreSintesiDinamico');
  
  if (!contenitoreSintesi) {
    const elSintesi = document.getElementById('numeroSintesi');
    const cardOriginale = elSintesi ? elSintesi.closest('.card') : null;

    if (cardOriginale) {
      contenitoreSintesi = document.createElement('div');
      contenitoreSintesi.id = 'contenitoreSintesiDinamico';
      cardOriginale.parentNode.insertBefore(contenitoreSintesi, cardOriginale);
      cardOriginale.remove();
    }
  }

  // Genera ed eroga l'HTML fresco e ordinato ad ogni ricalcolo
  if (contenitoreSintesi) {
    let htmlGruppo = '';

    sezioni.forEach(s => {
      htmlGruppo += `
        <div class="card" style="text-align: center; margin-bottom: 25px; padding: 20px;">
          
          <!-- SEZIONE IMPRONTA -->
          <div class="card-title center">IMPRONTA DEL LEGAME - ${s.etichetta}</div>
          <h2 style="font-size: 2.8rem; color: var(--accent-gold); font-family: var(--font-title); margin: 6px 0;">${s.impronta.numero}</h2>
          <div>
            <span class="badge ${s.impronta.badgeClass}">${s.impronta.badge}</span>
            <strong style="display:block; margin-top:8px; color:var(--accent-gold-light); font-size:1.05rem;">${s.impronta.titolo}</strong>
          </div>
          <p style="margin-top: 14px; font-size: 0.9rem; color: var(--text-main); line-height: 1.5;">${s.impronta.testo}</p>

          <!-- SEPARATORE ELEGANTE -->
          <hr style="border: 0; height: 1px; background: linear-gradient(to right, transparent, rgba(212, 175, 55, 0.4), transparent); margin: 20px 0;">

          <!-- SEZIONE CICLO INTEGRATA -->
          <div class="card-title center" style="font-size: 0.85rem; opacity: 0.9;">CICLO DELLA RELAZIONE</div>
          <h3 style="font-size: 2rem; color: var(--accent-gold-light); font-family: var(--font-title); margin: 4px 0;">${s.ciclo.numero}</h3>
          <p style="margin-top: 8px; font-size: 0.88rem; color: var(--text-main); line-height: 1.45; font-style: italic;">${s.ciclo.testo}</p>

        </div>
      `;
    });

    contenitoreSintesi.innerHTML = htmlGruppo;
  }

  // MANTIENI LA RIGA DEL CICLO SUBITO DOPO:
  const numCiclo = calcolaCicloRelazione(dataA, dataB);

  // ==========================================================================
  // CONFRONTI E RISPECCHIAMENTI
  // ==========================================================================
  let coincidenze = [];
  const pA = nomeAInput || 'Persona A';
  const pB = nomeBInput || 'Persona B';

  const base = (n) => {
    if (!n) return null;
    let x = parseInt(n, 10);
    while (x > 9 && ![11, 22].includes(x)) {
      x = String(x).split('').reduce((s, d) => s + parseInt(d, 10), 0);
    }
    return x;
  };

  // 1. Stessi Aspetti (Destino=Destino, Anima=Anima, Io=Io)
  if (destinoA && destinoB && base(destinoA) === base(destinoB)) {
    coincidenze.push(`<strong>Stesso Destino (${destinoA}):</strong> ${pA} e ${pB} condividono la stessa direzione evolutiva.`);
  }
  if (animaA && animaB && base(animaA) === base(animaB)) {
    coincidenze.push(`<strong>Stessa Anima (${animaA}):</strong> ${pA} e ${pB} condividono gli stessi desideri e motivazioni profonde.`);
  }
  if (ioA && ioB && base(ioA) === base(ioB)) {
    coincidenze.push(`<strong>Stesso Io (${ioA}):</strong> ${pA} e ${pB} condividono la stessa modalità espressiva e personalità.`);
  }

  // 2. Anima <-> Destino
  if (animaA && destinoB && base(animaA) === base(destinoB)) {
    coincidenze.push(`L'<strong>Anima di ${pA}</strong> (${animaA}) = <strong>Destino di ${pB}</strong> (${destinoB})`);
  }
  if (animaB && destinoA && base(animaB) === base(destinoA)) {
    coincidenze.push(`L'<strong>Anima di ${pB}</strong> (${animaB}) = <strong>Destino di ${pA}</strong> (${destinoA})`);
  }

  // 3. Anima <-> Io
  if (animaA && ioB && base(animaA) === base(ioB)) {
    coincidenze.push(`L'<strong>Anima di ${pA}</strong> (${animaA}) = <strong>Io di ${pB}</strong> (${ioB})`);
  }
  if (animaB && ioA && base(animaB) === base(ioA)) {
    coincidenze.push(`L'<strong>Anima di ${pB}</strong> (${animaB}) = <strong>Io di ${pA}</strong> (${ioA})`);
  }

  // 4. Destino <-> Io
  if (destinoA && ioB && base(destinoA) === base(ioB)) {
    coincidenze.push(`Il <strong>Destino di ${pA}</strong> (${destinoA}) = <strong>Io di ${pB}</strong> (${ioB})`);
  }
  if (destinoB && ioA && base(destinoB) === base(ioA)) {
    coincidenze.push(`Il <strong>Destino di ${pB}</strong> (${destinoB}) = <strong>Io di ${pA}</strong> (${ioA})`);
  }

  // Rendering Box Rispecchiamento
  let boxRispecchiamento = document.getElementById('boxRispecchiamento');
  if (coincidenze.length > 0) {
    let htmlRispecchiamento = `
      <div style="background: rgba(212, 175, 55, 0.1); border-left: 4px solid #d4af37; padding: 14px; margin-top: 15px; border-radius: 6px;">
        <h4 style="margin:0 0 10px 0; color:#d4af37; font-size:1.1rem; display:flex; align-items:center; gap:6px;">
          <span>✨</span> Legame Pregresso (Rispecchiamento Numerico)
        </h4>
        <ul style="margin:0; padding-left:20px; font-size:0.95rem; line-height:1.5;">
          ${coincidenze.map(c => `<li style="margin-bottom:6px;">${c}</li>`).join('')}
        </ul>
      </div>
    `;

    if (!boxRispecchiamento) {
      boxRispecchiamento = document.createElement('div');
      boxRispecchiamento.id = 'boxRispecchiamento';
      const container = document.getElementById('risultati-container');
      container.appendChild(boxRispecchiamento);
    }
    boxRispecchiamento.innerHTML = htmlRispecchiamento;
    boxRispecchiamento.style.display = 'block';
  } else if (boxRispecchiamento) {
    boxRispecchiamento.style.display = 'none';
  }

  // Rendering Ciclo
  document.getElementById('numeroCiclo').innerText = numCiclo;
  let descCiclo = DESCRIZIONI_CICLO[numCiclo] || `Numero di ciclo ${numCiclo}: definisce la frequenza evolutiva generale lungo il percorso comune della coppia.`;
  document.getElementById('descrizioneCiclo').innerText = descCiclo;

  const containerRisultati = document.getElementById('risultati-container');
  containerRisultati.style.display = 'block';
  containerRisultati.scrollIntoView({ behavior: 'smooth' });
}
// ============================================================================
// LIGNAGGIO FAMILIARE - GESTIONE INTERFACCIA E LOGICA DI PRESENTAZIONE
// (Utilizza esclusivamente il motore centrale di calcolo da calcoli.js)
// ============================================================================

/**
 * Calcola l'impronta numerologica del Lignaggio Familiare
 * richiamando unicamente le funzioni esposte da calcoli.js
 * 
 * @param {Object} datiFamiglia - { cognomePaterno, cognomeMaterno }
 * @returns {Object} Risultato dell'analisi del lignaggio
 */
function calcolaLignaggioFamiliare(datiFamiglia) {
    const cognomeP = datiFamiglia.cognomePaterno || "";
    const cognomeM = datiFamiglia.cognomeMaterno || "";

    // Calcoli sui singoli rami tramite calcolaStringaNumerica di calcoli.js
    const ramoPaterno = window.calcolaStringaNumerica ? window.calcolaStringaNumerica(cognomeP) : { anima: 0, persona: 0, espressione: 0 };
    const ramoMaterno = window.calcolaStringaNumerica ? window.calcolaStringaNumerica(cognomeM) : { anima: 0, persona: 0, espressione: 0 };

    // Formattazione per la visualizzazione (mantiene Maestri e Karmici con / monocifra)
    function formattaValore(num) {
        if (!num) return "-";
        if ([11, 22, 33, 13, 14, 16, 19].includes(num) && window.riduciMonocifraStretta) {
            return `${num}/${window.riduciMonocifraStretta(num)}`;
        }
        return num;
    }

    // Estrazione dinamica dell'Archetipo dal database globale
    function estraiArchetipo(num) {
        if (!num) return "Archetipo";
        let base = window.riduciMonocifraStretta ? window.riduciMonocifraStretta(num) : num;
        const db = window.databaseArchetipi || {};
        return (db[num] || db[base] || { nome: "Archetipo" }).nome;
    }

    return {
        paterno: {
            cognome: cognomeP.toUpperCase(),
            lignaggioAnimico: formattaValore(ramoPaterno.anima),
            lignaggioPersonalita: formattaValore(ramoPaterno.persona),
            lignaggioFamiliare: formattaValore(ramoPaterno.espressione),
            archetipo: estraiArchetipo(ramoPaterno.espressione)
        },
        materno: {
            cognome: cognomeM.toUpperCase(),
            lignaggioAnimico: formattaValore(ramoMaterno.anima),
            lignaggioPersonalita: formattaValore(ramoMaterno.persona),
            lignaggioFamiliare: formattaValore(ramoMaterno.espressione),
            archetipo: estraiArchetipo(ramoMaterno.espressione)
        }
    };
}

/**
 * Legge gli input dell'interfaccia utente, invoca il calcolo e aggiorna il DOM.
 */
function eseguiCalcoloLignaggioUI() {
    const inputPaterno = document.getElementById('cognomePaterno');
    const inputMaterno = document.getElementById('cognomeMaterno');

    const cognomeP = inputPaterno ? inputPaterno.value.trim() : "";
    const cognomeM = inputMaterno ? inputMaterno.value.trim() : "";

    if (!cognomeP && !cognomeM) {
        alert("Inserisci almeno un cognome per calcolare il Lignaggio Familiare.");
        return;
    }

    // Elaborazione tramite motore esterno
    const risultato = calcolaLignaggioFamiliare({
        cognomePaterno: cognomeP,
        cognomeMaterno: cognomeM
    });

    // --- AGGIORNAMENTO DOM RAMO PATERNO ---
    if (document.getElementById('resCognomePaterno')) document.getElementById('resCognomePaterno').innerText = risultato.paterno.cognome || "-";
    if (document.getElementById('resAnimicoPaterno')) document.getElementById('resAnimicoPaterno').innerText = risultato.paterno.lignaggioAnimico;
    if (document.getElementById('resPersonalitaPaterno')) document.getElementById('resPersonalitaPaterno').innerText = risultato.paterno.lignaggioPersonalita;
    if (document.getElementById('resFamiliarePaterno')) document.getElementById('resFamiliarePaterno').innerText = risultato.paterno.lignaggioFamiliare;

    // --- AGGIORNAMENTO DOM RAMO MATERNO ---
    if (document.getElementById('resCognomeMaterno')) document.getElementById('resCognomeMaterno').innerText = risultato.materno.cognome || "-";
    if (document.getElementById('resAnimicoMaterno')) document.getElementById('resAnimicoMaterno').innerText = risultato.materno.lignaggioAnimico;
    if (document.getElementById('resPersonalitaMaterno')) document.getElementById('resPersonalitaMaterno').innerText = risultato.materno.lignaggioPersonalita;
    if (document.getElementById('resFamiliareMaterno')) document.getElementById('resFamiliareMaterno').innerText = risultato.materno.lignaggioFamiliare;

    // Mostra il contenitore dei risultati se presente
    const bloccoRisultati = document.getElementById('risultatiLignaggio');
    if (bloccoRisultati) bloccoRisultati.style.display = 'block';
}

// Esposizione funzioni al contesto globale
window.calcolaLignaggioFamiliare = calcolaLignaggioFamiliare;
window.eseguiCalcoloLignaggioUI = eseguiCalcoloLignaggioUI;