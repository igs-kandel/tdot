// Skript für die Volumen‑Stationen‑App.
// Dieses Skript kümmert sich um das dynamische Rendern der einzelnen
// Stationen, nimmt Benutzereingaben entgegen und zeigt Feedback sowie
// Hilfestellungen an. Alles wird ohne externe Frameworks umgesetzt, um die
// Bedienung offline zu ermöglichen.

(() => {
  const app = document.getElementById('app');
  const modalOverlay = document.getElementById('modal-overlay');
  const modal = document.getElementById('modal');
  const modalContent = document.getElementById('modal-content');
  const modalClose = document.getElementById('modal-close');

  // Stationendaten definieren: Überschrift, Instruktionen, Auswahlmöglichkeiten,
  // Hilfstext und korrekte Antwort. Diese können bei Bedarf angepasst werden.
  const stations = [
    {
      id: 1,
      type: 'guess3',
      heading: 'In welches Gefäß passt mehr rein?',
      // Die Benutzer:innen dürfen die Gefäße anfassen, aber noch nicht den Zucker benutzen
      preface: 'Gib zuerst deine Schätzung ab! Es gibt kein richtig oder falsch, es geht nur um deine Einschätzung "auf den ersten Blick". Du darfst dafür Gefäße gerne anfassen, aber noch nicht den Zucker!',
      options: [
        'in blau passt mehr',
        'in grün passt mehr',
        'in beide passt genau gleich viel'
      ],
      finalPrompt: 'Finde es jetzt genau heraus, indem du Zucker benutzt. Aber wie kann dir der Zucker dabei helfen? Leg los!',
      helpText: 'Fülle ein Gefäß VOLLSTÄNDIG mit Zucker. Schütte danach den Zucker aus diesem Gefäß direkt in das andere Gefäß. Anschließend weißt du, in welches mehr rein passt!',
      // Richtige Antwort: in beide passt genau gleich viel
      correct: 'in beide passt genau gleich viel'
    },
    {
      id: 2,
      type: 'guess3',
      heading: 'In welches Gefäß passt mehr rein?',
      // Wasserstation: Gefäße dürfen angefasst werden, aber noch nicht befüllt
      preface: 'Gib zuerst deine Schätzung ab! Es gibt kein richtig oder falsch, es geht nur um deine Einschätzung "auf den ersten Blick". Du darfst dafür Gefäße gerne anfassen, aber noch nicht das Wasser benutzen!',
      options: [
        'in gelb passt mehr',
        'in grün passt mehr',
        'in beide passt genau gleich viel'
      ],
      // Hinweis zum Aufwischen von Kleckereien wurde ergänzt
      finalPrompt: 'Finde es jetzt genau heraus, indem du das Wasser benutzt. Aber wie kann dir das Wasser dabei helfen? Leg los! (Kleckereien bitte direkt aufwischen!)',
      helpText: 'Fülle ein Gefäß VOLLSTÄNDIG mit Wasser. Schütte danach das Wasser aus diesem Gefäß direkt in das andere Gefäß. Anschließend weißt du, in welches mehr rein passt!',
      correct: 'in gelb passt mehr'
    },
    {
      id: 3,
      type: 'guess3calc',
      heading: 'In welches Gefäß passt mehr rein?',
      // Station mit kleinen Holzwürfeln: Gefäße anfassen erlaubt, Holzwürfel erst später benutzen
      preface: 'Gib zuerst deine Schätzung ab! Es gibt kein richtig oder falsch, es geht nur um deine Einschätzung "auf den ersten Blick". Du darfst dafür Gefäße gerne anfassen, aber noch nicht die kleinen Holzwürfel benutzen! TIPP: Es passt NICHT gleich viel in beide rein',
      // Die Gleich‑viel‑Option wurde entfernt, da die Volumina unterschiedlich sind
      options: [
        'in blau passt mehr',
        'in gelb passt mehr'
      ],
      finalPrompt: 'Finde es jetzt genau heraus, indem du die kleinen Holzwürfel benutzt. Aber wie können dir die kleinen Holzwürfel dabei helfen? Leg los!',
      // Fragezeichen am Ende ergänzt
      helpText: 'Wie viele kleine Holzwürfel passen jeweils in die Figuren?',
      // Richtige Antwort für Station 3: in blau passt mehr
      correct: 'in blau passt mehr'
    },
    {
      id: 4,
      type: 'order',
      heading: 'Ordne die Gefäße nach der Größe. Beginne mit dem Größten!',
      // Station 4: Reihenfolge der Gefäße schätzen. Die Gefäße dürfen
      // angefasst werden, Reis erst danach verwenden. Hinweis auf Drag‑And‑Drop
      // wurde ergänzt.
      preface: 'Gib zuerst deine Schätzung ab! Es gibt kein richtig oder falsch, es geht nur um deine Einschätzung "auf den ersten Blick". Du darfst die drei Gefäße gerne anfassen, aber noch nicht den Reis benutzen! Hinweis: Durch Drücken der Kreise kannst du ihre Reihenfolge ändern. Ganz links soll das größte Gefäß hin.',
      colors: ['blau', 'grün', 'gelb'],
      finalPrompt: 'Finde es jetzt genau heraus, indem du den Reis benutzt. Aber wie kann dir der Reis dabei helfen? Leg los!',
      helpText: 'Fülle ein Gefäß VOLLSTÄNDIG mit Reis. Schütte danach den Reis aus diesem Gefäß direkt in das andere Gefäß. Anschließend weißt du, in welches mehr rein passt! Mache das mit allen Gefäßen, dann kennst du die richtige Reihenfolge!',
      // Neue korrekte Reihenfolge von groß nach klein (links nach rechts)
      correctOrder: ['blau', 'gelb', 'grün']
    },
    {
      id: 5,
      type: 'times',
      // Überschrift angepasst: Menge der Pyramide im gelben Würfel bestimmen
      heading: 'Wie oft passt die Menge der Pyramide in den (gelben) Würfel?',
      // Schätzung: Pyramide und Würfel dürfen angefasst werden, Sand erst später
      preface: 'Gib zuerst deine Schätzung ab! Es gibt kein richtig oder falsch, es geht nur um deine Einschätzung "auf den ersten Blick". Du darfst die Pyramide und den Würfel anfassen, aber noch nicht den Sand.',
      // Vor jede Zahl wird "ungefähr" gesetzt, um die Erwartung an die Schätzung zu verdeutlichen
      options: ['ungefähr 2 Mal', 'ungefähr 3 Mal', 'ungefähr 4 Mal', 'ungefähr 5 Mal'],
      finalPrompt: 'Finde es jetzt genau heraus, indem du den Sand benutzt. Aber wie kann dir der Sand dabei helfen? Leg los!',
      // Text angepasst: Sand mit Pyramide und gelbem Würfel benutzen
      helpText: 'Fülle die Pyramide VOLLSTÄNDIG mit Sand. Schütte danach den Sand aus der Pyramide direkt in den (gelben) Würfel. Wie oft musst du diesen Vorgang wiederholen, bis der Würfel vollständig befüllt ist?',
      // Richtige Antwort: ungefähr 3 Mal
      correct: 'ungefähr 3 Mal'
    },
    {
      id: 6,
      // Station 6 wird nun als Schätzaufgabe mit drei Optionen gestellt
      type: 'guess3',
      // Überschrift und Optionen angepasst: es sind nun zwei Dosen sowie die Option, dass beide ungefähr gleich groß sind
      heading: 'In welche Dose passt mehr rein',
      preface: 'Gib zuerst deine Schätzung ab! Es gibt kein richtig oder falsch, es geht nur um deine Einschätzung "auf den ersten Blick". Du darfst die beiden Dosen anfassen, aber noch nicht das Wasser.',
      // Die Knöpfe heißen jetzt „blau“, „grün“ und „beide ungefähr gleich“
      options: ['blau', 'grün', 'beide ungefähr gleich'],
      // Der Ablauf mit Wasserbehälter und Stift bleibt gleich
      finalPrompt: 'Finde es jetzt genau heraus, indem du den Behälter mit Wasser und den Stift benutzt. Aber wie kann dir der Behälter gefüllt mit Wasser und der Stift dabei helfen? Leg los!',
      helpText: 'Tauche eins der Gefäße komplett unter die Wasseroberfläche. Siehst du wie der Wasserstand steigt? Markiere den Wasserstand mit dem Stift. Tauche danach das zweite Gefäß vollständig unter die Wasseroberfläche... Was kannst du beobachten?',
      // Neue korrekte Antwort: beide ungefähr gleich
      correct: 'beide ungefähr gleich'
    }
  ];

  // Merke dir den Status jeder Station. Mögliche Werte: 'pending', 'correct', 'incorrect'.
  const stationStatus = new Array(stations.length).fill('pending');

  /**
   * Startseite mit sechs Stationen darstellen.
   */
  function renderStart() {
    clearApp();
    // Überschrift auf der Startseite mit Smiley und Hinweistext. Der Text
    // beschreibt das Vorgehen und weist darauf hin, dass die Materialien
    // am Stationstisch bleiben müssen.
    const startHeading = document.createElement('h2');
    startHeading.innerHTML =
      'Gehe zu einer Station deiner Wahl und bearbeite diese! <span role="img" aria-label="Smiley">😊</span><br>' +
      'Du kannst die Materialien jeder Station benutzen und anfassen. Alle Materialien müssen aber an dem jeweiligen Stationstisch bleiben, DANKE!';
    startHeading.style.color = '#000';
    /* Die Schriftgröße wird um 10 % reduziert (von 1.4 rem auf 1.26 rem),
       damit die Überschrift auf der Startseite etwas dezenter wirkt. */
    startHeading.style.fontSize = '1.26rem';
    startHeading.style.textAlign = 'center';
    /* Die Überschrift nutzt die volle Breite ihres Containers, es wird
       keine maximale Breite mehr vorgegeben. */
    startHeading.style.width = '100%';
    startHeading.style.maxWidth = '100%';
    startHeading.style.marginBottom = '1rem';
    app.appendChild(startHeading);
    const grid = document.createElement('div');
    grid.className = 'start-grid';
    for (let i = 1; i <= 6; i++) {
      const btn = document.createElement('button');
      btn.className = 'btn start-btn';
      // Text und Darstellung abhängig vom Status der Station
      const status = stationStatus[i - 1];
      const label = `Station ${i}`;
      if (status === 'correct') {
        // Für korrekt gelöste Station ein kräftiger Grünton und Symbole
        btn.style.backgroundColor = '#3cb371';
        btn.style.color = '#fff';
        btn.innerHTML = `${label}<br><span style="font-size:1.5rem">🎉 ✅</span>`;
      } else if (status === 'incorrect') {
        // Für falsch gelöste Station ein roter Button
        btn.style.backgroundColor = '#e63946';
        btn.style.color = '#fff';
        btn.innerHTML = `${label}`;
      } else {
        // unbelegte Station
        btn.textContent = label;
      }
      // Klickhandler abhängig vom Status
      btn.addEventListener('click', () => {
        if (stationStatus[i - 1] === 'incorrect') {
          // Zeige Pop‑Up, dass diese Station nicht korrekt gelöst wurde
          showLockedInfo(i);
        } else {
          renderStation(i);
        }
      });
      grid.appendChild(btn);
    }
    app.appendChild(grid);
  }

  /**
   * Hauptfunktion zum Rendern einer Station.
   * Abhängig vom Typ werden andere Elemente erzeugt.
   */
  function renderStation(number) {
    const station = stations[number - 1];
    clearApp();

    // Überschrift für die Station: zeigt auch die Nummer an
    const stationHeader = document.createElement('h1');
    stationHeader.textContent = `Station ${number}`;
    app.appendChild(stationHeader);

    // Große Überschrift der Aufgabe
    const h = document.createElement('h2');
    h.textContent = station.heading;
    app.appendChild(h);

    // Preface (wird nach der ersten Schätzung ausgeblendet)
    const p = document.createElement('p');
    p.textContent = station.preface;
    app.appendChild(p);

    // Container für den ersten Schritt (Schätzung)
    const firstContainer = document.createElement('div');
    firstContainer.className = 'answers';

    if (station.type === 'guess3' || station.type === 'guess3calc') {
      station.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'btn';
        btn.textContent = opt;
        // Farbe entsprechend der Option setzen (z.B. blau, grün, gelb)
        setButtonColor(btn, opt);
        btn.addEventListener('click', () => {
          handleInitialAnswer(station, opt, firstContainer, h, null, p);
        });
        firstContainer.appendChild(btn);
      });
    } else if (station.type === 'times') {
      station.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'btn';
        btn.textContent = opt;
        setButtonColor(btn, opt);
        btn.addEventListener('click', () => {
          handleInitialAnswer(station, opt, firstContainer, h, null, p);
        });
        firstContainer.appendChild(btn);
      });
    } else if (station.type === 'order') {
      // Drag‑Bereich mit Kreisen und Bestätigungs‑Button für die Schätzung
      const orderContainer = createReorderSection([...station.colors]);
      firstContainer.appendChild(orderContainer);
      const submitBtn = document.createElement('button');
      submitBtn.className = 'btn';
      submitBtn.textContent = 'Bestätigen';
      submitBtn.addEventListener('click', () => {
        const currentOrder = Array.from(orderContainer.children).map(el => el.dataset.color);
        handleInitialAnswer(station, currentOrder.join(', '), firstContainer, h, currentOrder, p);
      });
      firstContainer.appendChild(submitBtn);
    }
    app.appendChild(firstContainer);

    // Zurück zur Startseite Knopf
    const back = document.createElement('button');
    back.className = 'btn btn-help back-btn';
    back.textContent = 'Zurück zur Startseite';
    back.addEventListener('click', () => {
      renderStart();
    });
    app.appendChild(back);
  }

  /**
   * Behandelt die Abgabe der ersten Schätzung. Blendet die Knöpfe aus,
   * zeigt die getroffene Schätzung an und generiert den zweiten Schritt.
   *
   * @param {Object} station Stationenobjekt
   * @param {String} guess Die vom Benutzer gewählte Option (oder Reihenfolge)
   * @param {HTMLElement} container Das Element, das die Auswahlknöpfe enthält
   * @param {HTMLElement} headingElement Das Überschriftenelement (wird zur Anzeige der gewählten Schätzung genutzt)
   * @param {Array} orderArray Optional: die aktuelle Reihenfolge (für Station 4)
   */
  function handleInitialAnswer(station, guess, container, headingElement, orderArray, prefaceElement) {
    // Zeige die getroffene Schätzung über der zweiten Frage
    const guessLine = document.createElement('p');
    guessLine.innerHTML = `Deine Schätzung war: <strong>${guess}</strong>`;
    headingElement.insertAdjacentElement('afterend', guessLine);

    // Präambeltext entfernen, damit er nicht weiter sichtbar bleibt
    if (prefaceElement && prefaceElement.parentNode) {
      prefaceElement.remove();
    }

    // Speichere die erste Schätzung im Stationenobjekt
    if (orderArray) {
      // Für Drag‑Reihenfolge speichere das Array für die spätere Auswertung
      station.userInitial = orderArray;
    } else {
      station.userInitial = guess;
    }

    // Entferne bzw. blende die erste Auswahl aus
    container.innerHTML = '';

    // Zweites Prompt unter der Schätzung anzeigen
    const finalPrompt = document.createElement('p');
    finalPrompt.textContent = station.finalPrompt;
    app.insertBefore(finalPrompt, container.nextSibling);

    // Erzeuge zweiten Antwortbereich (oder Drag‑Bereich)
    const secondContainer = document.createElement('div');
    secondContainer.className = 'answers';
    if (station.type === 'guess3' || station.type === 'guess3calc') {
      station.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'btn';
        btn.textContent = opt;
        setButtonColor(btn, opt);
        btn.addEventListener('click', () => {
          handleFinalAnswer(station, opt, secondContainer);
        });
        secondContainer.appendChild(btn);
      });
    } else if (station.type === 'times') {
      station.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'btn';
        btn.textContent = opt;
        // bei times keine Farbe
        btn.addEventListener('click', () => {
          handleFinalAnswer(station, opt, secondContainer);
        });
        secondContainer.appendChild(btn);
      });
    } else if (station.type === 'order') {
      // zweiter Drag‑Bereich
      const orderContainer = createReorderSection([...station.colors]);
      secondContainer.appendChild(orderContainer);
      const submitBtn = document.createElement('button');
      submitBtn.className = 'btn';
      submitBtn.textContent = 'Bestätigen';
      submitBtn.addEventListener('click', () => {
        const currentOrder = Array.from(orderContainer.children).map(el => el.dataset.color);
        handleFinalAnswer(station, currentOrder, secondContainer);
      });
      secondContainer.appendChild(submitBtn);
    }
    // Falls Station 3: Taschenrechner hinzufügen
    if (station.type === 'guess3calc') {
      const calc = createCalculator();
      secondContainer.appendChild(calc);
    }
    app.appendChild(secondContainer);

    // Hilfe‑Knopf anlegen
    const helpBtn = document.createElement('button');
    helpBtn.className = 'btn btn-help';
    helpBtn.style.marginLeft = '1rem';
    helpBtn.textContent = 'Hilfe';
    helpBtn.addEventListener('click', () => {
      showHelp(station.helpText);
    });
    app.appendChild(helpBtn);
  }

  /**
   * Behandelt die Abgabe der zweiten Antwort. Prüft auf Richtigkeit und
   * zeigt entsprechendes Feedback (Konfetti oder rotes X).
   *
   * @param {Object} station Stationenobjekt
   * @param {String|Array} answer Die gewählte Option oder Reihenfolge
   * @param {HTMLElement} container Das Container‑Element, in dem die Antwortknöpfe liegen
   */
  function handleFinalAnswer(station, answer, container) {
    // Deaktivieren der Knöpfe zur Vermeidung mehrfacher Klicks
    Array.from(container.querySelectorAll('button')).forEach(btn => {
      btn.disabled = true;
    });
    let correct;
    if (station.type === 'order') {
      // answer ist ein Array
      const userOrder = Array.isArray(answer) ? answer : answer.split(',').map(s => s.trim());
      correct = JSON.stringify(userOrder) === JSON.stringify(station.correctOrder);
    } else {
      correct = answer === station.correct;
    }
    if (correct) {
      // Nutzer belohnen: kräftiges Konfetti anzeigen und Erfolgsfenster einblenden
      showConfetti(true);
      // Merke als korrekt gelöst
      stationStatus[station.id - 1] = 'correct';
      showSuccess(station, answer);
    } else {
      // Als falsch markieren und erweitertes Fehlverhalten zeigen
      stationStatus[station.id - 1] = 'incorrect';
      showFailure(station, answer);
    }
  }

  /**
   * Erstellt einen Taschenrechner. Dieser besteht aus einer Anzeige und
   * Tasten für Ziffern und Operatoren. Doppelpunkt wird als Division, Punkt als
   * Multiplikation interpretiert. Das Ergebnis wird in der Anzeige dargestellt.
   */
  function createCalculator() {
    const calcWrap = document.createElement('div');
    calcWrap.className = 'calculator';
    const display = document.createElement('div');
    display.className = 'calc-display';
    display.textContent = '';
    const btnContainer = document.createElement('div');
    btnContainer.className = 'calc-buttons';
    const keys = ['7','8','9','+','4','5','6','-','1','2','3','*','0',':','='];
    keys.forEach(key => {
      const b = document.createElement('button');
      b.className = 'btn';
      // Übersetze den Stern in einen Punkt, damit es wie gewünscht aussieht
      b.textContent = (key === '*') ? '.' : key;
      b.addEventListener('click', () => {
        if (key === '=') {
          try {
            const expr = display.textContent.replace(/:/g, '/');
            // '*' bleibt '*' als Multiplikationsoperator. Der angezeigte Punkt wurde nur im Button ersetzt.
            const result = eval(expr);
            display.textContent = result;
          } catch (e) {
            display.textContent = 'Fehler';
          }
        } else {
          // Multiplikation: wenn Punkt angezeigt wird, fügen wir '*'
          if (key === '*') {
            display.textContent += '*';
          } else {
            display.textContent += key;
          }
        }
      });
      btnContainer.appendChild(b);
    });
    calcWrap.appendChild(display);
    calcWrap.appendChild(btnContainer);
    return calcWrap;
  }

  /**
   * Weise einem Antwortknopf anhand seines Textes die passende Hintergrundfarbe zu.
   * Für Optionen mit Farbworten (blau, grün, gelb) wird die jeweilige Farbe
   * verwendet. Alle anderen Optionen behalten die Standardfarbe.
   *
   * @param {HTMLElement} btn Das Button‑Element
   * @param {String} text Der Text des Buttons
   */
  function setButtonColor(btn, text) {
    const lower = (text || '').toLowerCase();
    if (lower.includes('blau')) {
      btn.style.backgroundColor = '#8cc8e7';
      btn.style.color = '#fff';
    } else if (lower.includes('grün')) {
      btn.style.backgroundColor = '#b8e0c2';
      btn.style.color = '#333';
    } else if (lower.includes('gelb')) {
      btn.style.backgroundColor = '#fff6b3';
      btn.style.color = '#333';
    }
  }

  /**
   * Erstellt einen Drag‑und‑Drop‑Bereich für Station 4. Die Kreise können per
   * Drag‑and‑Drop in ihrer Reihenfolge vertauscht werden. Zurückgegeben wird
   * das Container‑Element, das die Kreise enthält.
   *
   * @param {Array<String>} colors Die Farben in der Ausgangsreihenfolge
   */
  function createReorderSection(colors) {
    const container = document.createElement('div');
    container.className = 'reorder-container';
    colors.forEach(color => {
      const c = document.createElement('div');
      c.className = `circle ${color}`;
      c.dataset.color = color;
      c.draggable = true;
      container.appendChild(c);
    });
    // Drag‑and‑drop Logik für Desktop (draggable) und Tap‑Reihenfolge für Touch/Click
    let dragEl = null;
    container.addEventListener('dragstart', e => {
      dragEl = e.target;
      e.dataTransfer.setData('text/plain', e.target.dataset.color);
    });
    container.addEventListener('dragover', e => {
      e.preventDefault();
    });
    container.addEventListener('drop', e => {
      e.preventDefault();
      if (!dragEl || !e.target.classList.contains('circle')) return;
      const originIndex = Array.from(container.children).indexOf(dragEl);
      const targetIndex = Array.from(container.children).indexOf(e.target);
      if (originIndex < 0 || targetIndex < 0 || originIndex === targetIndex) return;
      if (originIndex < targetIndex) {
        container.insertBefore(dragEl, e.target.nextSibling);
      } else {
        container.insertBefore(dragEl, e.target);
      }
    });
    // Tap‑basierte Reihenfolge: Beim ersten Tippen wird ein Kreis markiert, beim zweiten Tippen getauscht
    let selected = null;
    container.addEventListener('click', e => {
      const target = e.target;
      if (!target.classList.contains('circle')) return;
      if (!selected) {
        // Ersten Kreis auswählen
        selected = target;
        selected.classList.add('selected');
      } else {
        // Zweiter Kreis angetippt: tauschen, falls unterschiedlich
        if (selected !== target) {
          const originIndex = Array.from(container.children).indexOf(selected);
          const targetIndex = Array.from(container.children).indexOf(target);
          if (originIndex < targetIndex) {
            container.insertBefore(selected, target.nextSibling);
          } else {
            container.insertBefore(selected, target);
          }
        }
        // Auswahl zurücksetzen
        selected.classList.remove('selected');
        selected = null;
      }
    });
    return container;
  }

  /**
   * Zeigt ein einfaches Konfetti mit bunten Rechtecken über die gesamte Seite.
   * Da externe Bibliotheken offline schwer zu laden sind, erzeugen wir die
   * Partikel dynamisch und lassen sie herunterfallen. Nach einigen Sekunden
   * entfernt sich der Effekt automatisch.
   */
  /**
   * Zeigt Konfetti auf dem Bildschirm. Bei der Variante `big` wird
   * die Anzahl der Partikel erhöht und die Größe der Partikel variiert,
   * sodass ein deutlich größeres Feuerwerk entsteht. Wir nutzen
   * nach Möglichkeit die eingebaute canvas‑confetti Bibliothek. Fällt
   * diese weg, bauen wir selbst Konfetti.
   *
   * @param {boolean} big Falls wahr, mehr und größere Partikel anzeigen.
   */
  function showConfetti(big = false) {
    // Wenn canvas‑confetti vorhanden ist, nutze diese Bibliothek für ein kräftiges Feuerwerk
    if (typeof confetti === 'function') {
      // Erhöhe die Partikelanzahl und die Größe der Partikel für ein noch eindrucksvolleres Feuerwerk
      const particleCount = big ? 600 : 150;
      const defaults = {
        origin: { y: 0.1 },
        spread: big ? 160 : 90,
        scalar: big ? 1.8 : 1,
        colors: ['#26ccff','#a25afd','#ff5e7e','#88ff5a','#fcff42','#ffa62d','#ff36ff']
      };
      confetti({ particleCount, ...defaults });
      // Weitere Schüsse für das große Konfetti, um es lebendig wirken zu lassen
      if (big) {
        setTimeout(() => {
          confetti({ particleCount: 500, ...defaults, origin: { y: 0.2 } });
        }, 250);
        setTimeout(() => {
          confetti({ particleCount: 400, ...defaults, origin: { y: 0.3 } });
        }, 600);
      }
      return;
    }
    // Fallback: generiere Div‑Konfetti
    const colors = ['#26ccff','#a25afd','#ff5e7e','#88ff5a','#fcff42','#ffa62d','#ff36ff'];
    const count = big ? 500 : 150;
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.top = '0';
    container.style.left = '0';
    container.style.width = '100%';
    container.style.height = '100%';
    container.style.pointerEvents = 'none';
    container.style.overflow = 'hidden';
    container.style.zIndex = '2000';
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      const baseSize = big ? 12 : 6;
      const size = Math.floor(Math.random() * (big ? 12 : 8)) + baseSize;
      piece.style.width = `${size}px`;
      piece.style.height = `${size * 0.6}px`;
      piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      piece.style.left = Math.random() * 100 + '%';
      piece.style.top = '-20px';
      piece.style.opacity = (Math.random() * 0.5 + 0.5).toString();
      piece.style.transform = `rotate(${Math.random() * 360}deg)`;
      const duration = 3 + Math.random() * 2;
      const delay = Math.random() * 0.5;
      piece.style.animation = `confetti-fall ${duration}s linear ${delay}s forwards`;
      container.appendChild(piece);
    }
    document.body.appendChild(container);
    setTimeout(() => {
      container.remove();
    }, 6000);
  }

  /**
   * Zeigt das Hilfe‑Modal mit einem bestimmten Text an.
   * @param {String} text
   */
  function showHelp(text) {
    modalContent.textContent = text;
    // Füge eine spezielle Klasse hinzu, um das Modal als Hilfsfenster zu
    // kennzeichnen. Der entsprechende CSS‑Stil verleiht ihm ein
    // pastellrotes Aussehen und eine quadratischere Form.
    modal.classList.add('help-modal');
    modalOverlay.classList.remove('hidden');
  }

  /**
   * Zeigt ein Fehler‑Pop‑Up nach einer falschen Eingabe. Neben einem großen roten X
   * wird die gesamte Seite (außer dem X und dem Pop‑Up) langsam in Schwarz‑Weiß
   * überführt. Nach einer kurzen Wartezeit erscheint ein rotes Pop‑Up mit
   * Informationen zur Schätzung, zur Antwort und zur korrekten Lösung. Am Ende
   * gibt es einen Knopf zurück zur Startseite.
   *
   * @param {Object} station Das Stationenobjekt
   * @param {String|Array} finalAnswer Die abschließende Antwort des Benutzers
   */
  function showFailure(station, finalAnswer) {
    // Deaktiviere sämtliche Buttons, damit nichts mehr angeklickt werden kann
    document.querySelectorAll('button').forEach(btn => btn.disabled = true);
    // Blende großes rotes X ein
    const feedback = document.createElement('div');
    feedback.className = 'feedback';
    feedback.textContent = '✖';
    app.appendChild(feedback);
    setTimeout(() => {
      feedback.classList.add('visible');
    }, 50);
    // Nach 1 Sekunde alles entsättigen
    setTimeout(() => {
      document.body.classList.add('grayscale');
    }, 1000);
    // Nach 2 Sekunden das X entfernen und Pop‑Up anzeigen
    setTimeout(() => {
      feedback.classList.remove('visible');
      feedback.remove();
      // Setze Inhalt für das Fehler‑Modal zusammen
      let initialDisplay;
      let correctDisplay;
      let finalDisplay;
      if (station.type === 'order') {
        const initialGuess = station.userInitial;
        const initArr = Array.isArray(initialGuess) ? initialGuess : initialGuess.split(',').map(s => s.trim());
        initialDisplay = initArr.join(', ');
        correctDisplay = station.correctOrder.join(', ');
        const ansArr = Array.isArray(finalAnswer) ? finalAnswer : finalAnswer.split(',').map(s => s.trim());
        finalDisplay = ansArr.join(', ');
      } else {
        initialDisplay = station.userInitial;
        correctDisplay = station.correct;
        finalDisplay = finalAnswer;
      }
      // Bewertungssatz generieren
      let initialCorrect;
      if (station.type === 'order') {
        const initGuess = station.userInitial;
        const initArr2 = Array.isArray(initGuess) ? initGuess : initGuess.split(',').map(s => s.trim());
        initialCorrect = JSON.stringify(initArr2) === JSON.stringify(station.correctOrder);
      } else {
        initialCorrect = station.userInitial === station.correct;
      }
      let evaluation;
      if (initialCorrect) {
        evaluation = 'Deine erste Schätzung war richtig, doch deine abschließende Antwort leider nicht.';
      } else {
        evaluation = 'Sowohl deine Schätzung als auch deine finale Antwort waren leider falsch.';
      }
      const html = `
        <h2>Schade, das war nicht richtig!</h2>
        <p><strong>Deine Schätzung:</strong> ${initialDisplay}</p>
        <p><strong>Deine Antwort:</strong> ${finalDisplay}</p>
        <p><strong>Korrekte Lösung:</strong> ${correctDisplay}</p>
        <p>${evaluation}</p>
        <button id="failure-close" class="btn btn-help" style="margin-top:1rem">Zurück zur Startseite</button>
      `;
      modalContent.innerHTML = html;
      modal.classList.remove('help-modal');
      modal.classList.add('failure-modal');
      modalOverlay.classList.remove('hidden');
      const closeBtn = document.getElementById('failure-close');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          // Schließe das Modal und entferne Graustufen
          modalOverlay.classList.add('hidden');
          modal.classList.remove('failure-modal');
          document.body.classList.remove('grayscale');
          // Zurück zur Startseite
          renderStart();
        });
      }
    }, 2000);
  }

  /**
   * Zeigt ein Pop‑Up an, wenn eine Station nach falscher Lösung erneut
   * ausgewählt wird. Es informiert die Nutzer:innen darüber, dass sie
   * diese Station nicht korrekt gelöst haben und eine andere wählen sollen.
   *
   * @param {number} i Die Stationsnummer
   */
  function showLockedInfo(i) {
    modalContent.innerHTML = `
      <h2>Station ${i} wurde nicht korrekt gelöst</h2>
      <p>Du hast diese Station leider nicht richtig abgeschlossen. Bitte wähle eine andere Station aus.</p>
      <button id="locked-close" class="btn btn-help" style="margin-top:1rem">Schließen</button>
    `;
    modal.classList.remove('help-modal');
    modal.classList.remove('failure-modal');
    modalOverlay.classList.remove('hidden');
    const closeBtn = document.getElementById('locked-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        modalOverlay.classList.add('hidden');
      });
    }
  }

  /**
   * Zeigt ein Erfolgspop‑up nach einer korrekten Eingabe. Hier werden die
   * ursprünglich eingegebene Schätzung sowie die korrekte Antwort angezeigt.
   * Es wird außerdem vermerkt, ob die ursprüngliche Schätzung richtig war.
   *
   * @param {Object} station Das Stationenobjekt
   * @param {String|Array} finalAnswer Die abschließende Antwort des Benutzers
   */
  function showSuccess(station, finalAnswer) {
    // Berechne, ob die erste Schätzung korrekt war
    let initialCorrect = false;
    let initialDisplay;
    let correctDisplay;
    if (station.type === 'order') {
      // initial kann ein Array oder String sein
      const initialGuess = station.userInitial;
      const initialArray = Array.isArray(initialGuess) ? initialGuess : initialGuess.split(',').map(s => s.trim());
      initialCorrect = JSON.stringify(initialArray) === JSON.stringify(station.correctOrder);
      initialDisplay = Array.isArray(initialGuess) ? initialGuess.join(', ') : initialGuess;
      correctDisplay = station.correctOrder.join(', ');
    } else {
      initialCorrect = station.userInitial === station.correct;
      initialDisplay = station.userInitial;
      correctDisplay = station.correct;
    }
    // Setze den Inhalt des Modals zusammen
    const html = `
      <h2>Super gemacht!</h2>
      <p><strong>Deine erste Schätzung:</strong> ${initialDisplay}</p>
      <p><strong>Korrekte Lösung:</strong> ${correctDisplay}</p>
      <p>${initialCorrect ? 'Du hattest von Anfang an recht!' : 'Deine erste Einschätzung war tatsächlich falsch, aber du hast es dann danach richtig beantwortet, Glückwunsch!'}</p>
      <button id="success-close" class="btn btn-help" style="margin-top:1rem">Zurück zur Startseite</button>
    `;
    modalContent.innerHTML = html;
    // Erfolgsmodal: entferne Hilfe‑Klasse, füge success‑Klasse hinzu und zeige Modal an
    modal.classList.remove('help-modal');
    modal.classList.add('success-modal');
    modalOverlay.classList.remove('hidden');
    // Knopf zum Zurückkehren zur Startseite
    const closeBtn = document.getElementById('success-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        modalOverlay.classList.add('hidden');
        modal.classList.remove('success-modal');
        // Nach erfolgreichem Abschluss zurück zur Startseite mit aktualisierter Anzeige
        renderStart();
      });
    }
  }

  // Modal schließen
  modalClose.addEventListener('click', () => {
    // Bei Erfolg oder Fehler soll das Kreuz nicht schließen oder übernimmt spezielle Logik
    if (modal.classList.contains('failure-modal')) {
      // Bei einem Fehler‑Modal darf das Kreuz nichts machen
      return;
    }
    if (modal.classList.contains('success-modal')) {
      // Bei einem Erfolgs‑Modal wird über den Kreuz‑Klick zur Startseite zurückgekehrt
      modalOverlay.classList.add('hidden');
      modal.classList.remove('success-modal');
      renderStart();
      return;
    }
    // Standard: Hilfe‑Modal schließen
    modal.classList.remove('help-modal');
    modalOverlay.classList.add('hidden');
  });
  modalOverlay.addEventListener('click', (e) => {
    // Beim Klicken außerhalb des Modals schließen (nicht bei Erfolg oder Fehler)
    if (e.target === modalOverlay) {
      if (modal.classList.contains('failure-modal')) {
        // Klick außerhalb ignorieren, nur der Button darf das Fehler‑Modal schließen
        return;
      }
      if (modal.classList.contains('success-modal')) {
        // Klick außerhalb beendet das Erfolgs‑Modal und führt zur Startseite
        modalOverlay.classList.add('hidden');
        modal.classList.remove('success-modal');
        renderStart();
        return;
      }
      // Standard: Hilfe‑Modal schließen
      modal.classList.remove('help-modal');
      modalOverlay.classList.add('hidden');
    }
  });

  /**
   * Hilfsfunktion um die App zu leeren.
   */
  function clearApp() {
    while (app.firstChild) {
      app.removeChild(app.firstChild);
    }
  }

  // Konfetti‑Funktion: Wir binden canvas‑confetti ein. Wenn es nicht vorhanden ist,
  // Initiale Anzeige
  renderStart();
})();