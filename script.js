document.addEventListener('DOMContentLoaded', () => {

	// --- 1. POBIERANIE ELEMENTÓW DOM ---
	const docTypeSelect = document.getElementById('doc-type');
	const form = document.getElementById('instruction-form');
	const generateBtn = document.getElementById('generate-pdf-btn');
	const saveProjectBtn = document.getElementById('save-project-btn');
	const loadProjectInput = document.getElementById('load-project-input');
	const swiFields = document.querySelectorAll('.swi-field');
	const qcFields = document.querySelectorAll('.qc-field');
	const swiStepsContainer = document.getElementById('swi-steps-container');
	const qcStepsContainer = document.getElementById('qc-steps-container');
	const swiTitleInput = document.getElementById('swi-title');
	const swiDocNumberInput = document.getElementById('swi-doc-number');
	const companyLogoInput = document.getElementById('company-logo');

	let swiStepCounter = 0;
	let qcStepCounter = 0;

	// --- 2. LOGIKA INTERFEJSU UŻYTKOWNIKA (UI) ---

	// Zmienia widoczność pól formularza w zależności od wybranego typu dokumentu.
	const updateFormView = () => {
		const selectedType = docTypeSelect.value;

		swiFields.forEach(el => el.classList.toggle('hidden', selectedType !== 'SWI'));
		qcFields.forEach(el => el.classList.toggle('hidden', selectedType !== 'QC'));

		// Dynamiczne zarządzanie atrybutem 'required'
		document.querySelectorAll('#swi-title').forEach(el => el.required = (selectedType === 'SWI'));
		swiStepsContainer.querySelectorAll('textarea, input[type="number"]').forEach(el => el.required = (selectedType === 'SWI'));

		document.querySelectorAll('#product-name').forEach(el => el.required = (selectedType === 'QC'));
		qcStepsContainer.querySelectorAll('.qc-operation').forEach(el => el.required = (selectedType === 'QC'));

		// Dodawanie pierwszego kroku, jeśli brakuje
		if (selectedType === 'SWI' && swiStepsContainer.children.length === 0) addSwiStep();
		if (selectedType === 'QC' && qcStepsContainer.children.length === 0) addQcStep();
	};

	// Aktualizuje numerację kroków po ich dodaniu lub usunięciu.
	const updateStepNumbers = (container, counterClass) => {
		const stepBlocks = container.querySelectorAll('.step-block');
		stepBlocks.forEach((block, index) => {
			block.querySelector(counterClass).textContent = index + 1;
		});
		if (container === swiStepsContainer) swiStepCounter = stepBlocks.length;
		else if (container === qcStepsContainer) qcStepCounter = stepBlocks.length;
	};

	// Dodaje nowy blok kroku do formularza SWI.
	const addSwiStep = (data = {}) => {
		swiStepCounter++;
		const stepBlock = document.createElement('div');
		stepBlock.classList.add('step-block');
		stepBlock.innerHTML = `
            <button type="button" class="delete-step-btn" title="Usuń krok">❌</button>
            <h4>Krok <span class="step-number">${swiStepCounter}</span></h4>
            <label>Opis operacji:</label>
            <textarea rows="3" required placeholder="np. Przykręć śrubę M5...">${data.description || ''}</textarea>
            <label>Czas wykonania (sekundy):</label>
            <input type="number" min="1" required placeholder="np. 15" value="${data.time || ''}">
            <label>Ilustracja/Zdjęcie:</label>
            <div class="file-input-wrapper">
                <input type="file" id="swi-step-img-${swiStepCounter}" class="custom-file-input" accept="image/*">
                <label for="swi-step-img-${swiStepCounter}" class="file-input-label">Wybierz plik</label>
                <span class="file-name">Nie wybrano pliku</span>
            </div>
        `;
		swiStepsContainer.appendChild(stepBlock);
		updateStepNumbers(swiStepsContainer, '.step-number');
	};

	// Dodaje nowy blok punktu kontrolnego do formularza QC.
	const addQcStep = (data = {}) => {
		qcStepCounter++;
		const stepBlock = document.createElement('div');
		stepBlock.classList.add('step-block');
		stepBlock.innerHTML = `
            <button type="button" class="delete-step-btn" title="Usuń punkt">❌</button>
            <h4>Punkt kontrolny <span class="qc-step-number">${qcStepCounter}</span></h4>
            <div class="form-grid">
                <div>
                    <label>Krok w SWI:</label>
                    <input type="text" class="qc-swi-step" placeholder="np. 4.1" value="${data.swiStep || ''}">
                </div>
                <div>
                    <label>Tolerancje:</label>
                    <input type="text" class="qc-tolerance" placeholder="np. ±0.5mm" value="${data.tolerance || ''}">
                </div>
            </div>
            <label>Operacja do sprawdzenia:</label>
            <textarea rows="2" class="qc-operation" required placeholder="Sprawdź wymiar X za pomocą suwmiarki">${data.operation || ''}</textarea>
            <label>Ilustracja:</label>
            <div class="file-input-wrapper">
                 <input type="file" id="qc-step-img-${qcStepCounter}" class="custom-file-input" accept="image/*">
                 <label for="qc-step-img-${qcStepCounter}" class="file-input-label">Wybierz plik</label>
                 <span class="file-name">Nie wybrano pliku</span>
            </div>
        `;
		qcStepsContainer.appendChild(stepBlock);
		updateStepNumbers(qcStepsContainer, '.qc-step-number');
	};


	// --- 3. LOGIKA ZAPISU I WCZYTYWANIA PROJEKTU ---

	// Zbiera dane z formularza i zapisuje je do pliku JSON.
	const saveProject = () => {
		const projectData = {
			docType: docTypeSelect.value,
			author: document.getElementById('author').value,
			approver: document.getElementById('approver').value,
			revision: document.getElementById('revision').value,
			swi: {
				title: swiTitleInput.value,
				department: document.getElementById('department').value,
				safetyNotes: document.getElementById('safety-notes').value,
				steps: []
			},
			qc: {
				productName: document.getElementById('product-name').value,
				swiRevision: document.getElementById('swi-revision').value,
				scRevision: document.getElementById('sc-revision').value,
				steps: []
			}
		};

		swiStepsContainer.querySelectorAll('.step-block').forEach(block => {
			projectData.swi.steps.push({
				description: block.querySelector('textarea').value,
				time: block.querySelector('input[type="number"]').value
			});
		});

		qcStepsContainer.querySelectorAll('.step-block').forEach(block => {
			projectData.qc.steps.push({
				swiStep: block.querySelector('.qc-swi-step').value,
				tolerance: block.querySelector('.qc-tolerance').value,
				operation: block.querySelector('.qc-operation').value
			});
		});

		const dataStr = JSON.stringify(projectData, null, 2);
		const dataBlob = new Blob([dataStr], {
			type: 'application/json'
		});
		const url = URL.createObjectURL(dataBlob);
		const link = document.createElement('a');
		link.href = url;
		link.download = 'projekt_procesify.json';
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
		URL.revokeObjectURL(url);
	};

	// Wczytuje plik JSON i wypełnia formularz danymi.
	const loadProject = (event) => {
		const file = event.target.files[0];
		if (!file) return;

		const reader = new FileReader();
		reader.onload = (e) => {
			try {
				const data = JSON.parse(e.target.result);
				populateForm(data);
			} catch (error) {
				alert('Błąd: Nieprawidłowy format pliku projektu.');
				console.error("Błąd parsowania pliku JSON:", error);
			}
		};
		reader.readAsText(file);
		loadProjectInput.value = ''; // Reset, aby można było wczytać ten sam plik ponownie
	};

	// Wypełnia formularz na podstawie wczytanych danych.
	const populateForm = (data) => {
		docTypeSelect.value = data.docType;
		document.getElementById('author').value = data.author;
		document.getElementById('approver').value = data.approver;
		document.getElementById('revision').value = data.revision;

		swiTitleInput.value = data.swi.title;
		document.getElementById('department').value = data.swi.department;
		document.getElementById('safety-notes').value = data.swi.safetyNotes;

		document.getElementById('product-name').value = data.qc.productName;
		document.getElementById('swi-revision').value = data.qc.swiRevision;
		document.getElementById('sc-revision').value = data.qc.scRevision;

		swiStepsContainer.innerHTML = '';
		qcStepsContainer.innerHTML = '';
		swiStepCounter = 0;
		qcStepCounter = 0;

		data.swi.steps.forEach(stepData => addSwiStep(stepData));
		data.qc.steps.forEach(stepData => addQcStep(stepData));

		updateFormView();
		swiTitleInput.dispatchEvent(new Event('input')); // Aktualizacja numeru dokumentu SWI

		alert('Projekt został wczytany. Pamiętaj, aby ponownie załączyć wszystkie pliki graficzne (logo i ilustracje).');
	};


	// --- 4. GŁÓWNA LOGIKA GENEROWANIA PDF ---

	// Główna funkcja wywoływana po zatwierdzeniu formularza.
	const handleFormSubmit = async (event) => {
		event.preventDefault();
		generateBtn.disabled = true;
		generateBtn.textContent = 'Generowanie...';

		try {
			const docType = docTypeSelect.value;
			const logoFile = companyLogoInput.files[0];
			const logoData = logoFile ? await readFileAsDataURL(logoFile) : null;

			let docDefinition, fileName;

			if (docType === 'SWI') {
				({
					docDefinition,
					fileName
				} = await createSwiPdf(logoData));
			} else if (docType === 'QC') {
				({
					docDefinition,
					fileName
				} = await createQcPdf(logoData));
			}

			if (docDefinition) {
				pdfMake.createPdf(docDefinition).download(fileName);
			}

		} catch (error) {
			console.error("Błąd podczas generowania PDF:", error);
			alert(`Wystąpił nieoczekiwany błąd: ${error.message}.`);
		} finally {
			generateBtn.disabled = false;
			generateBtn.textContent = 'Generuj PDF';
		}
	};

	// Tworzy definicję dokumentu SWI.
	const createSwiPdf = async (logoData) => {
		const docTitle = swiTitleInput.value;
		const docNumber = swiDocNumberInput.value;
		const department = document.getElementById('department').value;
		const safetyNotes = document.getElementById('safety-notes').value;
		const docTypeFullName = 'Instrukcja Pracy Standardowej (SWI)';

		const stepBlocks = swiStepsContainer.querySelectorAll('.step-block');
		const imagesData = await processImages(stepBlocks);

		let content = [{
			text: docTitle,
			style: 'mainTitle',
			alignment: 'center'
		}, {
			text: `Wydział: ${department}`,
			style: 'subTitle',
			alignment: 'center'
		}, ];

		stepBlocks.forEach((block, i) => {
			content.push({
				stack: [{
					text: `Krok ${block.querySelector('.step-number').textContent}:`,
					style: 'stepTitle'
				}, {
					text: `Opis: ${block.querySelector('textarea').value}`,
					style: 'paragraph'
				}, {
					text: `Czas wykonania: ${block.querySelector('input[type="number"]').value} sekund`,
					style: 'paragraph',
					margin: [0, 0, 0, 10]
				}, imagesData[i] ? {
					image: imagesData[i],
					fit: [515, 400],
					alignment: 'center',
					margin: [0, 5, 0, 15]
				} : ''],
				unbreakable: true
			});
		});

		if (safetyNotes) {
			content.push({
				text: 'Uwagi BHP:',
				style: 'stepTitle'
			}, {
				text: safetyNotes,
				style: 'paragraph'
			});
		}

		const metadata = { ...getCommonMetadata(),
			docTypeFullName,
			docNumber,
			logoData
		};
		const docDefinition = createDocDefinition(content, metadata, 'SWI');
		const fileName = `${docNumber}_rev${metadata.revision}.pdf`;

		return {
			docDefinition,
			fileName
		};
	};

	// Tworzy definicję dokumentu QC.
	const createQcPdf = async (logoData) => {
		const productName = document.getElementById('product-name').value;
		const swiRevision = document.getElementById('swi-revision').value;
		const scRevision = document.getElementById('sc-revision').value;
		const docNumber = `QC_${productName.replace(/\s/g, '_')}`;

		const stepBlocks = qcStepsContainer.querySelectorAll('.step-block');
		const imagesData = await processImages(stepBlocks);

		const tableBody = [
            ['Krok', 'Krok w SWI', 'Operacja i sposób kontroli', 'Tolerancje', 'Ilustracja', 'Wykonanie']
			.map(h => ({
				text: h,
				style: 'tableHeader'
			}))
        ];

		stepBlocks.forEach((block, i) => {
			tableBody.push([{
				text: i + 1,
				style: 'tableCell',
				alignment: 'center'
			}, {
				text: block.querySelector('.qc-swi-step').value,
				style: 'tableCell',
				alignment: 'center'
			}, {
				text: block.querySelector('.qc-operation').value,
				style: 'tableCell'
			}, {
				text: block.querySelector('.qc-tolerance').value,
				style: 'tableCell',
				alignment: 'center'
			}, imagesData[i] ? {
				image: imagesData[i],
				fit: [80, 60],
				alignment: 'center'
			} : {
				text: '',
				style: 'tableCell'
			}, {
				text: '',
				style: 'tableCell'
			}]);
		});

		let content = [{
			text: 'Karta Kontroli Jakości',
			style: 'mainTitle',
			alignment: 'center'
		}, {
			text: `Produkt: ${productName}`,
			style: 'subTitle',
			alignment: 'center'
		}, {
			columns: [{
				text: `Aktualna rewizja SWI: ${swiRevision}`,
				style: 'paragraph'
			}, {
				text: `Aktualna rewizja SC: ${scRevision}`,
				style: 'paragraph'
			}],
			margin: [0, 0, 0, 20]
		}, {
			table: {
				headerRows: 1,
				widths: [25, 'auto', '*', 'auto', 'auto', 70],
				body: tableBody
			},
			layout: 'lightHorizontalLines'
		}, {
			columns: [{
				stack: [{
					text: 'Data produkcji:',
					style: 'signature'
				}, {
					text: '...........................',
					style: 'signatureLine'
				}]
			}, {
				stack: [{
					text: 'Numer zlecenia:',
					style: 'signature'
				}, {
					text: '...........................',
					style: 'signatureLine'
				}]
			}, {
				stack: [{
					text: 'Podpis kontrolera:',
					style: 'signature'
				}, {
					text: '...........................',
					style: 'signatureLine'
				}]
			}],
			margin: [0, 40, 0, 0]
		}];

		const commonMeta = getCommonMetadata();
		const metadata = {
			header: {
				productName,
				docNumber,
				revision: commonMeta.revision
			},
			footer: {
				author: commonMeta.author,
				approver: commonMeta.approver,
				genDate: commonMeta.genDate
			},
			logoData
		};
		const docDefinition = createDocDefinition(content, metadata, 'QC');
		const fileName = `${docNumber}_rev${commonMeta.revision}.pdf`;

		return {
			docDefinition,
			fileName
		};
	};


	// --- 5. FUNKCJE POMOCNICZE ---

	// Przetwarza obrazy z pól input na format Base64.
	const processImages = async (stepBlocks) => {
		return Promise.all(Array.from(stepBlocks).map(block => {
			const imgFile = block.querySelector('.custom-file-input').files[0];
			return imgFile ? readFileAsDataURL(imgFile) : Promise.resolve(null);
		}));
	};

	// Tworzy ostateczną definicję dokumentu PDF ze stylami, nagłówkiem i stopką.
	const createDocDefinition = (content, metadata, type = 'SWI') => {
		const definition = {
			content: content,
			styles: {
				mainTitle: {
					fontSize: 18,
					bold: true,
					margin: [0, 0, 0, 5]
				},
				subTitle: {
					fontSize: 14,
					margin: [0, 0, 0, 20]
				},
				stepTitle: {
					fontSize: 14,
					bold: true,
					margin: [0, 15, 0, 5]
				},
				paragraph: {
					fontSize: 11,
					margin: [0, 0, 0, 5]
				},
				headerFooter: {
					fontSize: 8,
					margin: [40, 10, 40, 0]
				},
				tableHeader: {
					bold: true,
					fontSize: 10,
					color: 'black',
					alignment: 'center',
					margin: [0, 5, 0, 5]
				},
				tableCell: {
					margin: [0, 5, 0, 5],
					fontSize: 9
				},
				signature: {
					fontSize: 10,
					alignment: 'center'
				},
				signatureLine: {
					fontSize: 10,
					alignment: 'center',
					margin: [0, 10, 0, 0]
				}
			},
			defaultStyle: {
				font: 'Roboto'
			}
		};

		// Konfiguracja nagłówka i stopki w zależności od typu dokumentu
		if (type === 'SWI') {
			const headerLeft = metadata.logoData ? {
				image: metadata.logoData,
				fit: [90, 20],
				margin: [0, -2, 0, 0]
			} : {
				text: metadata.docTypeFullName,
				alignment: 'left'
			};
			definition.header = {
				columns: [headerLeft, {
					text: `Numer dokumentu: ${metadata.docNumber}`,
					alignment: 'center'
				}, {
					text: `Rewizja: ${metadata.revision}`,
					alignment: 'right'
				}],
				style: 'headerFooter'
			};
		} else if (type === 'QC') {
			const headerLeft = metadata.logoData ? {
				image: metadata.logoData,
				fit: [90, 20],
				margin: [0, -2, 0, 0]
			} : {
				text: `Produkt: ${metadata.header.productName}`,
				alignment: 'left'
			};
			definition.header = {
				columns: [headerLeft, {
					text: `Numer dokumentu: ${metadata.header.docNumber}`,
					alignment: 'center'
				}, {
					text: `Rewizja: ${metadata.header.revision}`,
					alignment: 'right'
				}],
				style: 'headerFooter'
			};
		}

		definition.footer = (currentPage, pageCount) => {
			const footerMeta = (type === 'SWI') ? metadata : metadata.footer;
			return {
				columns: [{
					text: `Autor: ${footerMeta.author} | Akceptujący: ${footerMeta.approver}`,
					alignment: 'left'
				}, {
					text: `Data wygenerowania: ${footerMeta.genDate}`,
					alignment: 'center'
				}, {
					text: `Strona ${currentPage} z ${pageCount}`,
					alignment: 'right'
				}],
				style: 'headerFooter'
			};
		};

		return definition;
	};

	// Zbiera wspólne metadane z formularza.
	const getCommonMetadata = () => ({
		author: document.getElementById('author').value,
		approver: document.getElementById('approver').value,
		revision: document.getElementById('revision').value,
		genDate: new Date().toLocaleDateString('pl-PL')
	});

	// Odczytuje plik jako Data URL (Base64).
	const readFileAsDataURL = (file) => {
		return new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onload = () => resolve(reader.result);
			reader.onerror = (error) => reject(error);
			reader.readAsDataURL(file);
		});
	};

	// --- 6. INICJALIZACJA I NASŁUCHIWANIE ZDARZEŃ ---

	docTypeSelect.addEventListener('change', updateFormView);
	saveProjectBtn.addEventListener('click', saveProject);
	loadProjectInput.addEventListener('change', loadProject);
	swiTitleInput.addEventListener('input', () => {
		swiDocNumberInput.value = `SWI_${swiTitleInput.value.replace(/\s/g, '_')}`;
	});

	form.addEventListener('click', (event) => {
		if (event.target.classList.contains('add-step-btn')) {
			if (event.target.dataset.type === 'swi') addSwiStep();
			if (event.target.dataset.type === 'qc') addQcStep();
		}
		if (event.target.classList.contains('delete-step-btn')) {
			const stepBlock = event.target.closest('.step-block');
			const container = stepBlock.parentElement;
			stepBlock.remove();
			if (container === swiStepsContainer) updateStepNumbers(swiStepsContainer, '.step-number');
			else if (container === qcStepsContainer) updateStepNumbers(qcStepsContainer, '.qc-step-number');
		}
	});

	form.addEventListener('change', (event) => {
		if (event.target.classList.contains('custom-file-input')) {
			const fileNameSpan = event.target.nextElementSibling.nextElementSibling;
			if (event.target.files.length > 0) {
				fileNameSpan.textContent = event.target.files[0].name;
			} else {
				fileNameSpan.textContent = 'Nie wybrano pliku';
			}
		}
	});

	form.addEventListener('submit', handleFormSubmit);

	updateFormView(); // Inicjalizacja widoku
});

