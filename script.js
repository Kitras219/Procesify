// Wersja 23.3: Poprawki w formatowaniu PDF
// Wycentrowano zawartość tabel w pionie i poziomie dla KK i KU.
// Ujednolicono format numeru dokumentu dla KU, dodając do niego numer rewizji.

document.addEventListener('DOMContentLoaded', () => {

	// --- 1. POBIERANIE ELEMENTÓW DOM ---
	const docTypeSelect = document.getElementById('doc-type');
	const form = document.getElementById('instruction-form');
	const generateBtn = document.getElementById('generate-pdf-btn');
	const saveProjectBtn = document.getElementById('save-project-btn');
	const loadProjectInput = document.getElementById('load-project-input');

	// Kontenery i pola specyficzne dla typów dokumentów
	const allFormFields = document.querySelectorAll('.form-field');
	const ipsFields = document.querySelectorAll('.ips-field');
	const kkFields = document.querySelectorAll('.kk-field');
	const kuFields = document.querySelectorAll('.ku-field');
	const ipsStepsContainer = document.getElementById('ips-steps-container');
	const kkStepsContainer = document.getElementById('kk-steps-container');
	const kuOperatorsContainer = document.getElementById('ku-operators-container');

	const ipsTitleInput = document.getElementById('ips-title');
	const ipsDocNumberInput = document.getElementById('ips-doc-number');
	const productNameInput = document.getElementById('product-name');
	const companyLogoInput = document.getElementById('company-logo');
	const operatorCountInput = document.getElementById('operator-count');

	// --- 2. LOGIKA INTERFEJSU UŻYTKOWNIKA (UI) ---

	// Zmienia widoczność pól formularza i zarządza atrybutem 'required'.
	const updateFormView = () => {
		const selectedType = docTypeSelect.value;

		// Krok 1: Ukryj wszystkie specyficzne sekcje
		ipsFields.forEach(el => el.classList.add('hidden'));
		kkFields.forEach(el => el.classList.add('hidden'));
		kuFields.forEach(el => el.classList.add('hidden'));

		// Krok 2: Pokaż sekcje dla wybranego typu
		if (selectedType === 'IPS') {
			ipsFields.forEach(el => el.classList.remove('hidden'));
		} else if (selectedType === 'KK') {
			kkFields.forEach(el => el.classList.remove('hidden'));
		} else if (selectedType === 'KU') {
			kuFields.forEach(el => el.classList.remove('hidden'));
		}

		// Pola wspólne dla KK i KU (pole produktu)
		if (selectedType === 'KK' || selectedType === 'KU') {
			document.querySelector('label[for="product-name"]').parentElement.classList.remove('hidden');
		}

		// Krok 3: Zarządzaj atrybutem 'required' dynamicznie
		// Najpierw wyłącz 'required' dla wszystkich pól w formularzu
		form.querySelectorAll('[required]').forEach(el => el.required = false);

		// Następnie włącz 'required' tylko dla widocznych i wymaganych pól
		if (selectedType === 'IPS') {
			document.getElementById('ips-title').required = true;
			ipsStepsContainer.querySelectorAll('textarea, input[type="number"]').forEach(el => {
				el.required = true;
			});
		} else if (selectedType === 'KK') {
			document.getElementById('product-name').required = true;
			kkStepsContainer.querySelectorAll('.kk-operation').forEach(el => {
				el.required = true;
			});
		} else if (selectedType === 'KU') {
			document.getElementById('product-name').required = true;
			document.getElementById('operator-count').required = true;
		}

		// Krok 4: Dodaj pierwsze elementy, jeśli kontenery są puste
		if (selectedType === 'IPS' && ipsStepsContainer.children.length === 0) addIpsStep();
		if (selectedType === 'KK' && kkStepsContainer.children.length === 0) addKkStep();
		if (selectedType === 'KU' && kuOperatorsContainer.children.length === 0) updateOperatorBlocks();
	};

	// Aktualizuje bloki operatorów dla KU na podstawie wartości w inpucie.
	const updateOperatorBlocks = () => {
		const count = parseInt(operatorCountInput.value, 10) || 0;
		kuOperatorsContainer.innerHTML = ''; // Wyczyść istniejące bloki
		for (let i = 1; i <= count; i++) {
			addKuOperatorBlock(i);
		}
	};

	// Aktualizuje numerację kroków/punktów po ich dodaniu lub usunięciu.
	const updateStepNumbers = (container, counterClass) => {
		const stepBlocks = container.querySelectorAll('.step-block');
		stepBlocks.forEach((block, index) => {
			block.querySelector(counterClass).textContent = index + 1;
		});
	};

	// Dodaje nowy blok kroku do formularza IPS.
	const addIpsStep = (data = {}) => {
		const stepCounter = ipsStepsContainer.children.length + 1;
		const stepBlock = document.createElement('div');
		stepBlock.classList.add('step-block');
		stepBlock.innerHTML = `
            <button type="button" class="delete-step-btn" title="Usuń krok">❌</button>
            <h4>Krok <span class="step-number">${stepCounter}</span></h4>
            <label>Opis operacji:</label>
            <textarea rows="3" required placeholder="np. Przykręć śrubę M5...">${data.description || ''}</textarea>
            <label>Czas wykonania (sekundy):</label>
            <input type="number" min="1" required placeholder="np. 15" value="${data.time || ''}">
            <label>Ilustracja/Zdjęcie:</label>
            <div class="file-input-wrapper">
                <input type="file" id="ips-step-img-${stepCounter}" class="custom-file-input" accept="image/*">
                <label for="ips-step-img-${stepCounter}" class="file-input-label">Wybierz plik</label>
                <span class="file-name">Nie wybrano pliku</span>
            </div>
        `;
		ipsStepsContainer.appendChild(stepBlock);
		updateStepNumbers(ipsStepsContainer, '.step-number');
	};

	// Dodaje nowy blok punktu kontrolnego do formularza KK.
	const addKkStep = (data = {}) => {
		const stepCounter = kkStepsContainer.children.length + 1;
		const stepBlock = document.createElement('div');
		stepBlock.classList.add('step-block');
		stepBlock.innerHTML = `
            <button type="button" class="delete-step-btn" title="Usuń punkt">❌</button>
            <h4>Punkt kontrolny <span class="kk-step-number">${stepCounter}</span></h4>
            <div class="form-grid">
                <div>
                    <label>Krok w IPS:</label>
                    <input type="text" class="kk-ips-step" placeholder="np. 4.1" value="${data.ipsStep || ''}">
                </div>
                <div>
                    <label>Tolerancje:</label>
                    <input type="text" class="kk-tolerance" placeholder="np. ±0.5mm" value="${data.tolerance || ''}">
                </div>
            </div>
            <label>Operacja do sprawdzenia:</label>
            <textarea rows="2" class="kk-operation" required placeholder="Sprawdź wymiar X za pomocą suwmiarki">${data.operation || ''}</textarea>
            <label>Ilustracja:</label>
            <div class="file-input-wrapper">
                 <input type="file" id="kk-step-img-${stepCounter}" class="custom-file-input" accept="image/*">
                 <label for="kk-step-img-${stepCounter}" class="file-input-label">Wybierz plik</label>
                 <span class="file-name">Nie wybrano pliku</span>
            </div>
        `;
		kkStepsContainer.appendChild(stepBlock);
		updateStepNumbers(kkStepsContainer, '.kk-step-number');
	};

	// Dodaje blok dla jednego operatora w KU.
	const addKuOperatorBlock = (operatorIndex, data = {}) => {
		const operatorBlock = document.createElement('div');
		operatorBlock.classList.add('operator-block');
		operatorBlock.dataset.operatorIndex = operatorIndex;
		operatorBlock.innerHTML = `
            <h4>Operator ${operatorIndex}</h4>
            <label>Wymagane umiejętności:</label>
            <input type="text" class="ku-skills" placeholder="np. Lutowanie, spawanie TIG" value="${data.skills || ''}">
            <div class="ku-tools-container"></div>
            <button type="button" class="add-tool-btn">➕ Dodaj narzędzie</button>
        `;
		kuOperatorsContainer.appendChild(operatorBlock);

		if (data.tools && data.tools.length > 0) {
			data.tools.forEach(toolData => addKuToolBlock(operatorBlock.querySelector('.ku-tools-container'), toolData));
		} else {
			addKuToolBlock(operatorBlock.querySelector('.ku-tools-container')); // Dodaj jedno puste
		}
	};

	// Dodaje blok dla jednego narzędzia w bloku operatora w KU.
	const addKuToolBlock = (container, data = {}) => {
		const toolBlock = document.createElement('div');
		toolBlock.classList.add('tool-block');
		toolBlock.innerHTML = `
            <button type="button" class="delete-tool-btn" title="Usuń narzędzie">❌</button>
            <div class="form-grid">
                <div>
                    <label>Krok w IPS:</label>
                    <input type="text" class="ku-ips-step" placeholder="np. 2.3" value="${data.ipsStep || ''}">
                </div>
                <div>
                    <label>Narzędzie:</label>
                    <input type="text" class="ku-tool-name" placeholder="np. Wkrętarka Bosch" value="${data.toolName || ''}">
                </div>
            </div>
            <label>Nastawy narzędzia:</label>
            <textarea rows="2" class="ku-tool-settings" placeholder="Moment: 5Nm, Prędkość: 2">${data.settings || ''}</textarea>
            <label>Ilustracja narzędzia:</label>
            <div class="file-input-wrapper">
                 <input type="file" class="custom-file-input ku-tool-img" accept="image/*">
                 <label class="file-input-label">Wybierz plik</label>
                 <span class="file-name">Nie wybrano pliku</span>
            </div>
        `;
		// Unikalne ID dla inputu i labela, aby klikanie w label działało poprawnie
		const uniqueId = `ku-tool-img-${Date.now()}-${Math.random()}`;
		toolBlock.querySelector('.custom-file-input').id = uniqueId;
		toolBlock.querySelector('label.file-input-label').htmlFor = uniqueId;
		container.appendChild(toolBlock);
	};

	// --- 3. LOGIKA ZAPISU I WCZYTYWANIA PROJEKTU ---

	// Zbiera dane z formularza i zapisuje je do pliku JSON.
	const saveProject = () => {
		const projectData = {
			docType: docTypeSelect.value,
			author: document.getElementById('author').value,
			approver: document.getElementById('approver').value,
			revision: document.getElementById('revision').value,
			ips: {
				title: ipsTitleInput.value,
				department: document.getElementById('department').value,
				safetyNotes: document.getElementById('safety-notes').value,
				ppe: [],
				steps: []
			},
			kk: {
				productName: productNameInput.value,
				ipsRevision: document.getElementById('ips-revision').value,
				kuRevision: document.getElementById('ku-revision').value,
				steps: []
			},
			ku: {
				productName: productNameInput.value,
				operatorCount: operatorCountInput.value,
				operators: []
			}
		};

		document.querySelectorAll('.ppe-item input[type="checkbox"]:checked').forEach(checkbox => {
			projectData.ips.ppe.push(checkbox.id);
		});

		ipsStepsContainer.querySelectorAll('.step-block').forEach(block => {
			projectData.ips.steps.push({
				description: block.querySelector('textarea').value,
				time: block.querySelector('input[type="number"]').value
			});
		});

		kkStepsContainer.querySelectorAll('.step-block').forEach(block => {
			projectData.kk.steps.push({
				ipsStep: block.querySelector('.kk-ips-step').value,
				tolerance: block.querySelector('.kk-tolerance').value,
				operation: block.querySelector('.kk-operation').value
			});
		});

		kuOperatorsContainer.querySelectorAll('.operator-block').forEach(opBlock => {
			const operatorData = {
				skills: opBlock.querySelector('.ku-skills').value,
				tools: []
			};
			opBlock.querySelectorAll('.tool-block').forEach(toolBlock => {
				operatorData.tools.push({
					ipsStep: toolBlock.querySelector('.ku-ips-step').value,
					toolName: toolBlock.querySelector('.ku-tool-name').value,
					settings: toolBlock.querySelector('.ku-tool-settings').value,
				});
			});
			projectData.ku.operators.push(operatorData);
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
		loadProjectInput.value = '';
	};

	// Wypełnia formularz na podstawie wczytanych danych.
	const populateForm = (data) => {
		docTypeSelect.value = data.docType;
		document.getElementById('author').value = data.author;
		document.getElementById('approver').value = data.approver;
		document.getElementById('revision').value = data.revision;

		// Wypełnij dane IPS
		if (data.ips) {
			ipsTitleInput.value = data.ips.title;
			document.getElementById('department').value = data.ips.department;
			document.getElementById('safety-notes').value = data.ips.safetyNotes;

			document.querySelectorAll('.ppe-item input[type="checkbox"]').forEach(checkbox => checkbox.checked = false);
			if (data.ips.ppe && Array.isArray(data.ips.ppe)) {
				data.ips.ppe.forEach(ppeId => {
					const checkbox = document.getElementById(ppeId);
					if (checkbox) checkbox.checked = true;
				});
			}

			ipsStepsContainer.innerHTML = '';
			data.ips.steps.forEach(stepData => addIpsStep(stepData));
		}

		// Wypełnij dane KK
		if (data.kk) {
			productNameInput.value = data.kk.productName;
			document.getElementById('ips-revision').value = data.kk.ipsRevision;
			document.getElementById('ku-revision').value = data.kk.kuRevision;

			kkStepsContainer.innerHTML = '';
			data.kk.steps.forEach(stepData => addKkStep(stepData));
		}

		// Wypełnij dane KU
		if (data.ku) {
			productNameInput.value = data.ku.productName || (data.kk && data.kk.productName);
			operatorCountInput.value = data.ku.operatorCount || 1;

			kuOperatorsContainer.innerHTML = '';
			if (data.ku.operators && data.ku.operators.length > 0) {
				data.ku.operators.forEach((opData, index) => {
					addKuOperatorBlock(index + 1, opData);
				});
			} else {
				updateOperatorBlocks();
			}
		}

		updateFormView();
		ipsTitleInput.dispatchEvent(new Event('input'));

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

			if (docType === 'IPS') {
				({
					docDefinition,
					fileName
				} = await createIpsPdf(logoData));
			} else if (docType === 'KK') {
				({
					docDefinition,
					fileName
				} = await createKkPdf(logoData));
			} else if (docType === 'KU') {
				({
					docDefinition,
					fileName
				} = await createKuPdf(logoData));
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

	// Tworzy definicję dokumentu IPS.
	const createIpsPdf = async (logoData) => {
		const docTitle = ipsTitleInput.value;
		const docNumber = ipsDocNumberInput.value;
		const department = document.getElementById('department').value;
		const safetyNotes = document.getElementById('safety-notes').value;
		const docTypeFullName = 'Instrukcja Pracy Standardowej (IPS)';

		const selectedPpeItems = [];
		document.querySelectorAll('.ppe-item input:checked').forEach(checkbox => {
			selectedPpeItems.push({
				id: checkbox.id,
				name: checkbox.getAttribute('data-ppe-name'),
				imageSrc: checkbox.nextElementSibling.querySelector('img').src
			});
		});

		const ppeImages = await Promise.all(selectedPpeItems.map(async item => {
			try {
				const response = await fetch(item.imageSrc);
				const blob = await response.blob();
				const dataUrl = await readFileAsDataURL(blob);
				return {
					name: item.name,
					image: dataUrl
				};
			} catch (e) {
				console.error(`Nie udało się wczytać ikony: ${item.imageSrc}`);
				return {
					name: `${item.name} (ikona niedostępna)`
				};
			}
		}));

		const stepBlocks = ipsStepsContainer.querySelectorAll('.step-block');
		const imagesData = await processImages(stepBlocks);

		const bhpSection = {
			stack: [{
				text: 'BHP: Wymagane Środki Ochrony Indywidualnej',
				style: 'stepTitle'
			}],
			unbreakable: true
		};

		if (ppeImages.length > 0) {
			const ppeColumns = ppeImages.map(item => ({
				stack: [
					item.image ? {
						image: item.image,
						width: 40,
						alignment: 'center'
					} : {}, {
						text: item.name,
						alignment: 'center',
						fontSize: 9,
						margin: [0, 2, 0, 0]
					}
				]
			}));
			bhpSection.stack.push({
				columns: ppeColumns,
				margin: [0, 5, 0, 10]
			});
		} else {
			bhpSection.stack.push({
				text: 'Nie zdefiniowano wymaganych ŚOI.',
				style: 'paragraph',
				italics: true,
				margin: [0, 5, 0, 10]
			});
		}

		if (safetyNotes) {
			bhpSection.stack.push({
				text: 'Dodatkowe uwagi BHP:',
				style: 'paragraph',
				bold: true,
				margin: [0, 10, 0, 0]
			});
			bhpSection.stack.push({
				text: safetyNotes,
				style: 'paragraph'
			});
		}

		let content = [{
			text: docTitle,
			style: 'mainTitle',
			alignment: 'center'
		}, {
			text: `Wydział: ${department}`,
			style: 'subTitle',
			alignment: 'center'
		},
			bhpSection
		];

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

		const metadata = { ...getCommonMetadata(),
			docTypeFullName,
			docNumber,
			logoData
		};
		const docDefinition = createDocDefinition(content, metadata, 'IPS');
		const fileName = `${docNumber}_rev${metadata.revision}.pdf`;

		return {
			docDefinition,
			fileName
		};
	};

	// Tworzy definicję dokumentu KK.
	const createKkPdf = async (logoData) => {
		const productName = document.getElementById('product-name').value;
		const ipsRevision = document.getElementById('ips-revision').value;
		const kuRevision = document.getElementById('ku-revision').value;
		const docNumber = `KK_${productName.replace(/\s/g, '_')}`;

		const stepBlocks = kkStepsContainer.querySelectorAll('.step-block');
		const imagesData = await processImages(stepBlocks);

		const tableBody = [
			['Krok', 'Krok w IPS', 'Operacja i sposób kontroli', 'Tolerancje', 'Ilustracja', 'Wykonanie']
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
				text: block.querySelector('.kk-ips-step').value,
				style: 'tableCell',
				alignment: 'center'
			}, {
				text: block.querySelector('.kk-operation').value,
				style: 'tableCell',
                alignment: 'left' // Explicitly left-align this column
			}, {
				text: block.querySelector('.kk-tolerance').value,
				style: 'tableCell',
				alignment: 'center'
			}, imagesData[i] ? {
				image: imagesData[i],
				fit: [80, 60],
				alignment: 'center'
			} : {
				text: '',
				style: 'tableCell',
				alignment: 'center'
			}, {
				text: '',
				style: 'tableCell',
				alignment: 'center'
			}]);
		});

		let content = [{
			text: 'Karta Kontroli (KK)',
			style: 'mainTitle',
			alignment: 'center'
		}, {
			text: `Produkt: ${productName}`,
			style: 'subTitle',
			alignment: 'center'
		}, {
			columns: [{
				text: `Aktualna rewizja IPS: ${ipsRevision}`,
				style: 'paragraph'
			}, {
				text: `Aktualna rewizja KU: ${kuRevision}`,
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
					text: '\n...........................',
					style: 'signatureLine'
				}]
			}, {
				stack: [{
					text: 'Numer zlecenia:',
					style: 'signature'
				}, {
					text: '\n...........................',
					style: 'signatureLine'
				}]
			}, {
				stack: [{
					text: 'Podpis kontrolera:',
					style: 'signature'
				}, {
					text: '\n...........................',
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
		const docDefinition = createDocDefinition(content, metadata, 'KK');
		const fileName = `${docNumber}_rev${commonMeta.revision}.pdf`;

		return {
			docDefinition,
			fileName
		};
	};

	// Tworzy definicję dokumentu KU.
	const createKuPdf = async (logoData) => {
        const commonMeta = getCommonMetadata();
		const productName = productNameInput.value;
		const docNumber = `KU_${productName.replace(/\s/g, '_')}_rev${commonMeta.revision}`;

		let content = [{
			text: 'Karta Ustawień (KU)',
			style: 'mainTitle',
			alignment: 'center'
		}, {
			text: `Produkt: ${productName}`,
			style: 'subTitle',
			alignment: 'center',
			margin: [0, 0, 0, 20]
		}];

		const operatorBlocks = kuOperatorsContainer.querySelectorAll('.operator-block');
		for (let i = 0; i < operatorBlocks.length; i++) {
			const opBlock = operatorBlocks[i];
			const operatorIndex = opBlock.dataset.operatorIndex;
			const skills = opBlock.querySelector('.ku-skills').value;

			const toolBlocks = opBlock.querySelectorAll('.tool-block');
			const imagesData = await processImages(toolBlocks, '.ku-tool-img');

			const tableBody = [
				['Krok w IPS', 'Narzędzie', 'Nastawy', 'Ilustracja'].map(h => ({
					text: h,
					style: 'tableHeader'
				}))
			];

			toolBlocks.forEach((toolBlock, j) => {
				tableBody.push([
                    { text: toolBlock.querySelector('.ku-ips-step').value, style: 'tableCell', alignment: 'center' },
                    { text: toolBlock.querySelector('.ku-tool-name').value, style: 'tableCell', alignment: 'center' },
                    { text: toolBlock.querySelector('.ku-tool-settings').value, style: 'tableCell', alignment: 'left' },
                    imagesData[j] ? { image: imagesData[j], fit: [80, 60], alignment: 'center' } : { text: '', style: 'tableCell', alignment: 'center' }
                ]);
			});

			content.push({
				text: `Operator ${operatorIndex}`,
				style: 'stepTitle'
			}, {
				text: `Wymagane umiejętności: ${skills || 'Nie zdefiniowano'}`,
				style: 'paragraph',
				bold: true,
				italics: !skills
			}, {
				table: {
					headerRows: 1,
					widths: ['auto', '*', '*', 'auto'],
					body: tableBody
				},
				layout: 'lightHorizontalLines',
				margin: [0, 5, 0, 20]
			});
		}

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
		const docDefinition = createDocDefinition([], metadata, 'KU'); // Przekazujemy pusty content, bo budujemy go lokalnie
		docDefinition.content = content; // Nadpisujemy content
		const fileName = `${docNumber}.pdf`;

		return {
			docDefinition,
			fileName
		};
	};


	// --- 5. FUNKCJE POMOCNICZE ---

	// Przetwarza obrazy z pól input na format Base64.
	const processImages = async (blocks, selector = '.custom-file-input') => {
		return Promise.all(Array.from(blocks).map(block => {
			const imgFile = block.querySelector(selector).files[0];
			return imgFile ? readFileAsDataURL(imgFile) : Promise.resolve(null);
		}));
	};

	// Tworzy ostateczną definicję dokumentu PDF ze stylami, nagłówkiem i stopką.
	const createDocDefinition = (content, metadata, type) => {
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
					fontSize: 9,
                    alignment: 'center' // Domyślne centrowanie dla wszystkich komórek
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
		if (type === 'IPS') {
			const headerLeft = metadata.logoData ? {
				image: metadata.logoData,
				fit: [90, 20],
				margin: [0, -2, 0, 0]
			} : {
				text: metadata.docTypeFullName,
				alignment: 'left'
			};
			definition.header = {
				columns: [
                    headerLeft, {
						text: `Numer dokumentu: ${metadata.docNumber}`,
						alignment: 'center'
					}, {
						text: `Rewizja: ${metadata.revision}`,
						alignment: 'right'
					}
                ],
				style: 'headerFooter'
			};
		} else if (type === 'KK' || type === 'KU') {
			const headerLeft = metadata.logoData ? {
				image: metadata.logoData,
				fit: [90, 20],
				margin: [0, -2, 0, 0]
			} : {
				text: `Produkt: ${metadata.header.productName}`,
				alignment: 'left'
			};
			definition.header = {
				columns: [
                    headerLeft, {
						text: `Numer dokumentu: ${metadata.header.docNumber}`,
						alignment: 'center'
					}, {
						text: `Rewizja: ${metadata.header.revision}`,
						alignment: 'right'
					}
                ],
				style: 'headerFooter'
			};
		}

		definition.footer = (currentPage, pageCount) => {
			const footerMeta = (type === 'IPS') ? metadata : metadata.footer;
			return {
				columns: [
                    { text: `Autor: ${footerMeta.author} | Akceptujący: ${footerMeta.approver}`, alignment: 'left' },
                    { text: `Data wygenerowania: ${footerMeta.genDate}`, alignment: 'center' },
                    { text: `Strona ${currentPage} z ${pageCount}`, alignment: 'right' }
                ],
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
	operatorCountInput.addEventListener('change', updateOperatorBlocks);
	ipsTitleInput.addEventListener('input', () => {
		ipsDocNumberInput.value = `IPS_${ipsTitleInput.value.replace(/\s/g, '_')}`;
	});

	form.addEventListener('click', (event) => {
		if (event.target.classList.contains('add-step-btn')) {
			if (event.target.dataset.type === 'ips') addIpsStep();
			if (event.target.dataset.type === 'kk') addKkStep();
		}
		if (event.target.classList.contains('add-tool-btn')) {
			addKuToolBlock(event.target.previousElementSibling);
		}
		if (event.target.classList.contains('delete-step-btn')) {
			const stepBlock = event.target.closest('.step-block');
			const container = stepBlock.parentElement;
			stepBlock.remove();
			if (container === ipsStepsContainer) updateStepNumbers(ipsStepsContainer, '.step-number');
			else if (container === kkStepsContainer) updateStepNumbers(kkStepsContainer, '.kk-step-number');
		}
		if (event.target.classList.contains('delete-tool-btn')) {
			event.target.closest('.tool-block').remove();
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

