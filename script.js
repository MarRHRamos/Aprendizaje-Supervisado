document.addEventListener('DOMContentLoaded', () => {
    // Referencias a elementos del DOM
    const matrixAInput = document.getElementById('matrixA');
    const matrixBInput = document.getElementById('matrixB');
    const resultsOutput = document.getElementById('results');
    const csvFileInput = document.getElementById('csvFileInput');
    const viewCleanedCsvButton = document.getElementById('viewCleanedCsv');

    // Botones de Álgebra Matricial
    const addMatricesBtn = document.getElementById('addMatrices');
    const subtractMatricesBtn = document.getElementById('subtractMatrices');
    const multiplyMatricesBtn = document.getElementById('multiplyMatrices');
    const transposeMatrixABtn = document.getElementById('transposeMatrixA');
    const inverseMatrixABtn = document.getElementById('inverseMatrixA');
    const determinantMatrixABtn = document.getElementById('determinantMatrixA');

    // Botones de Machine Learning
    const linearRegressionBtn = document.getElementById('linearRegression');
    const ridgeRegressionBtn = document.getElementById('ridgeRegression');
    const covarianceMatrixBtn = document.getElementById('covarianceMatrix');
    const multicollinearityBtn = document.getElementById('multicollinearity');
    const logisticRegressionBtn = document.getElementById('logisticRegression');
    const cartTreeBtn = document.getElementById('cartTree');

    // Crear una instancia del Web Worker
    const worker = new Worker('worker.js');

    // --- HELPERS ---
    function displayResult(result, isHtml = false) {
        resultsOutput.className = 'p-3'; // reset class
        if (isHtml) {
            resultsOutput.innerHTML = result;
        } else if (typeof result === 'object' && result !== null) {
            resultsOutput.textContent = JSON.stringify(result, (key, value) => {
                // Para matrices de MathJS que vienen como arrays anidados
                if (Array.isArray(value) && value.every(Array.isArray)) {
                    return value.map(row => row.map(val => typeof val === 'number' ? parseFloat(val.toFixed(4)) : val));
                }
                if (typeof value === 'number') return parseFloat(value.toFixed(4));
                return value;
            }, 2);
        } else {
            resultsOutput.textContent = result;
        }
    }

    function displayError(error) {
        resultsOutput.textContent = `Error: ${error.message || error}`;
        resultsOutput.classList.add('text-danger'); // Opcional: añadir clase para estilo de error
    }

    function displayCsvAsTable(data) {
        if (!data || data.length === 0) {
            displayError(new Error("No hay datos CSV cargados o los datos están vacíos."));
            return;
        }

        const headers = Object.keys(data[0]);
        let table = '<div class="table-responsive"><table class="table table-striped table-bordered">';
        table += '<thead><tr>';
        headers.forEach(h => table += `<th>${h}</th>`);
        table += '</tr></thead>';
        table += '<tbody>';
        data.forEach(row => {
            table += '<tr>';
            headers.forEach(h => table += `<td>${row[h] === null ? '<i>null</i>' : row[h]}</td>`);
            table += '</tr>';
        });
        table += '</tbody></table></div>';

        displayResult(table, true);
    }

    function buildTreeHtml(node) {
        if (typeof node === 'number') {
            return `<li><a href="#">Predicción: ${node.toFixed(2)}</a></li>`;
        }

        let nodeInfo = ``;
        if (node.feature && node.value !== undefined) {
            nodeInfo += `${node.feature} < ${node.value.toFixed(2)}`;
        }
        if (node.samples !== undefined) {
            nodeInfo += `<br>Muestras: ${node.samples}`; // Añadir número de muestras
        }
        if (node.prediction !== undefined) {
            nodeInfo += `<br>Predicción: ${node.prediction.toFixed(2)}`; // Añadir predicción del nodo
        }

        let html = `<li><a href="#">${nodeInfo}</a><ul>`;
        html += buildTreeHtml(node.left);
        html += buildTreeHtml(node.right);
        html += '</ul></li>';
        return html;
    }

    function setButtonsDisabled(disabled) {
        const buttons = document.querySelectorAll('button');
        buttons.forEach(button => {
            if (button.id !== 'csvFileInput') { // No deshabilitar el input de archivo
                button.disabled = disabled;
            }
        });
        // También puedes añadir un spinner o mensaje de carga aquí
        if (disabled) {
            resultsOutput.textContent = "Procesando... por favor espera.";
            resultsOutput.classList.remove('text-danger');
        } else {
            resultsOutput.textContent = ""; // Limpiar el mensaje de procesamiento
        }
    }

    // --- MANEJADOR DE MENSAJES DEL WORKER ---
    worker.onmessage = function(e) {
        setButtonsDisabled(false); // Habilitar botones al recibir respuesta
        const { type, data, operation, algorithm, result, message } = e.data;

        switch (type) {
            case 'csvParsed':
                displayResult({ message: `CSV cargado y limpiado. ${data} filas procesadas. Ahora puedes ver los datos limpios o ejecutar los análisis.` });
                break;
            case 'csvDataForDisplay':
                displayCsvAsTable(data);
                break;
            case 'matrixResult':
                displayResult(result);
                break;
            case 'mlResult':
                if (algorithm === 'cartTree') {
                    const { tree, r2_score } = result;
                    let outputHtml = `<h4>Árbol CART (Regresión)</h4>`;
                    outputHtml += `<p><strong>R2 Score:</strong> ${r2_score}</p>`;
                    outputHtml += `<div class="tree"><ul>${buildTreeHtml(tree)}</ul></div>`;
                    displayResult(outputHtml, true);
                } else {
                    displayResult(result);
                }
                break;
            case 'error':
                displayError(new Error(message));
                break;
            default:
                displayError(new Error('Mensaje desconocido del worker.'));
        }
    };

    worker.onerror = function(error) {
        setButtonsDisabled(false); // Habilitar botones en caso de error
        displayError(new Error(`Error en el worker: ${error.message}`));
        console.error('Error en el Web Worker:', error);
    };

    // --- EVENT LISTENERS ---

    // Matrice
    addMatricesBtn.addEventListener('click', () => {
        setButtonsDisabled(true);
        worker.postMessage({ type: 'addMatrices', payload: { matrixA: matrixAInput.value, matrixB: matrixBInput.value } });
    });

    subtractMatricesBtn.addEventListener('click', () => {
        setButtonsDisabled(true);
        worker.postMessage({ type: 'subtractMatrices', payload: { matrixA: matrixAInput.value, matrixB: matrixBInput.value } });
    });

    multiplyMatricesBtn.addEventListener('click', () => {
        setButtonsDisabled(true);
        worker.postMessage({ type: 'multiplyMatrices', payload: { matrixA: matrixAInput.value, matrixB: matrixBInput.value } });
    });

    transposeMatrixABtn.addEventListener('click', () => {
        setButtonsDisabled(true);
        worker.postMessage({ type: 'transposeMatrixA', payload: { matrixA: matrixAInput.value } });
    });

    inverseMatrixABtn.addEventListener('click', () => {
        setButtonsDisabled(true);
        worker.postMessage({ type: 'inverseMatrixA', payload: { matrixA: matrixAInput.value } });
    });

    determinantMatrixABtn.addEventListener('click', () => {
        setButtonsDisabled(true);
        worker.postMessage({ type: 'determinantMatrixA', payload: { matrixA: matrixAInput.value } });
    });

    // CSV y Machine Learning
    csvFileInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            setButtonsDisabled(true);
            worker.postMessage({ type: 'parseCsv', payload: { file: file } });
        }
    });

    viewCleanedCsvButton.addEventListener('click', () => {
        setButtonsDisabled(true);
        worker.postMessage({ type: 'viewCleanedCsv' });
    });

    linearRegressionBtn.addEventListener('click', () => {
        setButtonsDisabled(true);
        worker.postMessage({ type: 'linearRegression' });
    });

    ridgeRegressionBtn.addEventListener('click', () => {
        setButtonsDisabled(true);
        worker.postMessage({ type: 'ridgeRegression' });
    });

    covarianceMatrixBtn.addEventListener('click', () => {
        setButtonsDisabled(true);
        worker.postMessage({ type: 'covarianceMatrix' });
    });

    multicollinearityBtn.addEventListener('click', () => {
        setButtonsDisabled(true);
        worker.postMessage({ type: 'multicollinearity' });
    });

    logisticRegressionBtn.addEventListener('click', () => {
        setButtonsDisabled(true);
        worker.postMessage({ type: 'logisticRegression' });
    });

    cartTreeBtn.addEventListener('click', () => {
        setButtonsDisabled(true);
        worker.postMessage({ type: 'cartTree' });
    });
});