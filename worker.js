// worker.js
// Importar librerías externas. self.importScripts() es síncrono.
// Asegúrate de que las rutas sean correctas desde la raíz del proyecto o donde se sirva el worker.
self.importScripts('https://cdnjs.cloudflare.com/ajax/libs/PapaParse/5.3.0/papaparse.min.js');
self.importScripts('https://cdnjs.cloudflare.com/ajax/libs/mathjs/11.8.0/math.min.js');

let csvData = null; // Almacenar los datos CSV procesados en el worker

// --- CLASES PARA MANEJO DE DATOS Y ANÁLISIS (COPIADAS DE script.js) ---

class DataProcessor {
    clean(data) {
        return data.map(row => {
            const cleanedRow = {};
            for (const key in row) {
                const newKey = key.trim().replace(/\s+/g, '_');
                let value = row[key];

                if (typeof value === 'string') {
                    value = value.trim();
                    if (value === '' || value.toLowerCase() === 'null' || value.toLowerCase() === 'na') {
                        value = null;
                    } else if (!isNaN(Number(value))) {
                        value = Number(value);
                    }
                }
                cleanedRow[newKey] = value;
            }
            return cleanedRow;
        }).filter(row => Object.values(row).some(v => v !== null));
    }

    // Modificado para ser llamado desde el worker
    getCsvData(file, callback) {
        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                const cleanedData = this.clean(results.data);
                csvData = cleanedData; // Almacenar en el worker
                callback(cleanedData);
            },
            error: (err) => {
                self.postMessage({ type: 'error', message: `Error al parsear CSV: ${err.message}` });
            }
        });
    }
}

class MatrixOperations {
    constructor(mathLib) { // Recibir math como argumento
        this.math = mathLib;
    }

    _parseMatrix(input) {
        try {
            return this.math.matrix(JSON.parse(input));
        } catch (e) {
            throw new Error('Error al parsear la matriz. Asegúrate de que el formato es JSON, ej: [[1,2],[3,4]]');
        }
    }

    add(a, b) {
        const matA = this._parseMatrix(a);
        const matB = this._parseMatrix(b);
        return this.math.add(matA, matB).toArray(); // Devolver array para facilitar la transferencia
    }

    subtract(a, b) {
        const matA = this._parseMatrix(a);
        const matB = this._parseMatrix(b);
        return this.math.subtract(matA, matB).toArray();
    }

    multiply(a, b) {
        const matA = this._parseMatrix(a);
        const matB = this._parseMatrix(b);
        return this.math.multiply(matA, matB).toArray();
    }

    transpose(a) {
        const matA = this._parseMatrix(a);
        return this.math.transpose(matA).toArray();
    }

    inverse(a) {
        const matA = this._parseMatrix(a);
        return this.math.inv(matA).toArray();
    }

    determinant(a) {
        const matA = this._parseMatrix(a);
        return this.math.det(matA);
    }
}

class MachineLearning {
    constructor(data, mathLib) { // Recibir math como argumento
        this.data = data;
        this.math = mathLib;
    }

    _validateData() {
        if (!this.data || this.data.length < 2) {
            throw new Error('No hay suficientes datos para el análisis. Carga un CSV con al menos 2 filas.');
        }
        const numericColumns = Object.keys(this.data[0]).filter(key => typeof this.data[0][key] === 'number');
        if (numericColumns.length < 2) {
            throw new Error('Se necesitan al menos dos columnas numéricas para este análisis.');
        }
        return numericColumns;
    }

    linearRegression() {
        const numericColumns = this._validateData();
        const x = this.data.map(row => row[numericColumns[0]]);
        const y = this.data.map(row => row[numericColumns[1]]);
        const n = y.length;

        const sumX = x.reduce((a, b) => a + b, 0);
        const sumY = y.reduce((a, b) => a + b, 0);
        const sumXY = x.map((xi, i) => xi * y[i]).reduce((a, b) => a + b, 0);
        const sumX2 = x.map(xi => xi * xi).reduce((a, b) => a + b, 0);

        const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
        const intercept = (sumY - slope * sumX) / n;

        const yMean = sumY / n;
        const ssTotal = y.map(yi => (yi - yMean) ** 2).reduce((a, b) => a + b, 0);
        const ssResidual = y.map((yi, i) => (yi - (slope * x[i] + intercept)) ** 2).reduce((a, b) => a + b, 0);
        const r2 = 1 - (ssResidual / ssTotal);

        return {
            equation: `y = ${slope.toFixed(4)}x + ${intercept.toFixed(4)}`,
            slope: slope.toFixed(4),
            intercept: intercept.toFixed(4),
            r2: r2.toFixed(4),
            variables: `X: ${numericColumns[0]}, Y: ${numericColumns[1]}`
        };
    }

    ridgeRegression(alpha = 0.1) {
        this._validateData();
        const result = this.linearRegression();
        result.note = `Regresión Ridge no implementada completamente. Mostrando resultado de Regresión Lineal con alpha=${alpha} (conceptual).`;
        return result;
    }

    covarianceMatrix() {
        const numericColumns = this._validateData();
        const n = this.data.length;
        const means = numericColumns.reduce((acc, key) => {
            acc[key] = this.data.reduce((sum, row) => sum + row[key], 0) / n;
            return acc;
        }, {});

        const covMatrix = numericColumns.map(key1 => 
            numericColumns.map(key2 => {
                const mean1 = means[key1];
                const mean2 = means[key2];
                let cov = 0;
                for (let i = 0; i < n; i++) {
                    cov += (this.data[i][key1] - mean1) * (this.data[i][key2] - mean2);
                }
                return cov / (n - 1);
            })
        );

        return { columns: numericColumns, matrix: covMatrix };
    }

    multicollinearity() {
        const covData = this.covarianceMatrix();
        const covMatrix = covData.matrix;
        const columns = covData.columns;
        const n = columns.length;
        const corrMatrix = Array(n).fill(0).map(() => Array(n).fill(0));
        const alerts = [];

        for (let i = 0; i < n; i++) {
            for (let j = i; j < n; j++) {
                const corr = covMatrix[i][j] / Math.sqrt(covMatrix[i][i] * covMatrix[j][j]);
                corrMatrix[i][j] = corr;
                corrMatrix[j][i] = corr;
                if (i !== j && Math.abs(corr) > 0.7) {
                    alerts.push(`Alta correlación (${corr.toFixed(3)}) entre ${columns[i]} y ${columns[j]}`);
                }
            }
        }

        return { columns: columns, matrix: corrMatrix, alerts: alerts };
    }
    
    logisticRegression(learningRate = 0.1, iterations = 1000) {
        const numericColumns = this._validateData();
        if (numericColumns.length < 2) {
            throw new Error('Se necesitan al menos dos columnas numéricas (una para características, una para el objetivo) para la Regresión Logística.');
        }

        const targetColumn = numericColumns[numericColumns.length - 1]; // Última columna numérica como objetivo
        const featureColumns = numericColumns.slice(0, numericColumns.length - 1); // El resto como características

        // Preparar X (características) y y (objetivo)
        let X = this.data.map(row => featureColumns.map(col => row[col]));
        let y = this.data.map(row => row[targetColumn]);

        // Validar que la columna objetivo sea binaria (0 o 1)
        const uniqueY = [...new Set(y)];
        if (uniqueY.length !== 2 || !uniqueY.includes(0) || !uniqueY.includes(1)) {
            throw new Error(`La columna objetivo '${targetColumn}' debe ser binaria (solo valores 0 y 1) para la Regresión Logística.`);
        }

        // Añadir el término de sesgo (intercepto) a X
        X = X.map(row => [1, ...row]); // Añadir 1 al principio de cada fila para el intercepto

        const m = X.length; // Número de ejemplos de entrenamiento
        const n = X[0].length; // Número de características (incluyendo el intercepto)

        // Inicializar pesos (coeficientes) a cero
        let weights = this.math.zeros(n).toArray();

        // Convertir X e y a matrices de mathjs para operaciones eficientes
        const mathX = this.math.matrix(X);
        const mathY = this.math.matrix(y).reshape([m, 1]); // Asegurar que y sea una matriz columna

        let costHistory = [];

        for (let i = 0; i < iterations; i++) {
            // Calcular la hipótesis h(x) = sigmoide(X * weights)
            const z = this.math.multiply(mathX, this.math.matrix(weights).reshape([n, 1]));
            const h = this.math.map(z, value => 1 / (1 + Math.exp(-value))); // Función sigmoide

            // Calcular el error (h - y)
            const error = this.math.subtract(h, mathY);

            // Calcular el gradiente
            const gradient = this.math.multiply(this.math.transpose(mathX), error);
            const gradientArray = gradient.toArray().flat(); // Convertir a array plano

            // Actualizar pesos
            for (let j = 0; j < n; j++) {
                weights[j] = weights[j] - (learningRate / m) * gradientArray[j];
            }

            // Calcular y registrar el costo (opcional, para depuración)
            if (i % 100 === 0 || i === iterations - 1) {
                const cost = this.math.multiply(this.math.transpose(mathY), this.math.log(h));
                const cost2 = this.math.multiply(this.math.transpose(this.math.subtract(1, mathY)), this.math.log(this.math.subtract(1, h)));
                const currentCost = (-1 / m) * this.math.add(cost, cost2).get([0, 0]);
                costHistory.push(currentCost);
            }
        }

        const coefficients = {};
        coefficients['intercepto'] = weights[0].toFixed(4);
        featureColumns.forEach((col, index) => {
            coefficients[col] = weights[index + 1].toFixed(4);
        });

        return {
            model: 'Regresión Logística',
            target: targetColumn,
            features: featureColumns,
            coefficients: coefficients,
            learningRate: learningRate,
            iterations: iterations,
            finalCost: costHistory[costHistory.length - 1] ? costHistory[costHistory.length - 1].toFixed(4) : 'N/A'
        };
    }

    // --- Implementación de Árbol CART (para Regresión) ---

    cartTree(maxDepth = 3, minSamples = 5) {
        const numericColumns = this._validateData();
        const target = numericColumns[1]; // Usar la segunda columna numérica como objetivo
        const features = numericColumns.filter(c => c !== target);

        const tree = this._buildTree(this.data, target, features, maxDepth, minSamples, 0);

        // Realizar predicciones sobre los datos de entrenamiento para calcular R2
        const y_true = this.data.map(row => row[target]);
        const y_pred = this.data.map(row => this._predict(tree, row, features));

        const r2 = this._calculateR2Score(y_true, y_pred);

        return { tree: tree, r2_score: r2.toFixed(4) };
    }

    _predict(tree, row, features) {
        if (typeof tree === 'number') {
            return tree; // Nodo terminal
        }

        const featureIndex = features.indexOf(tree.feature);
        if (row[tree.feature] < tree.value) {
            return this._predict(tree.left, row, features);
        } else {
            return this._predict(tree.right, row, features);
        }
    }

    _calculateR2Score(y_true, y_pred) {
        const n = y_true.length;
        if (n === 0) return 0;

        const y_true_mean = y_true.reduce((sum, val) => sum + val, 0) / n;

        let ss_total = 0;
        let ss_residual = 0;

        for (let i = 0; i < n; i++) {
            ss_total += (y_true[i] - y_true_mean) ** 2;
            ss_residual += (y_true[i] - y_pred[i]) ** 2;
        }

        if (ss_total === 0) {
            // Si todas las y_true son iguales, R2 es 1 si las predicciones también son iguales, 0 en otro caso.
            return ss_residual === 0 ? 1 : 0;
        }

        return 1 - (ss_residual / ss_total);
    }

    _getBestSplit(dataset, target, features) {
        const bestSplit = { score: Infinity, feature: null, value: null, groups: null };

        for (const feature of features) {
            const values = [...new Set(dataset.map(row => row[feature]))];
            // Ordenar valores para asegurar que el split sea consistente
            values.sort((a, b) => a - b);

            for (const value of values) {
                const groups = this._split(dataset, feature, value);
                // Evitar splits vacíos que causan errores o bucles infinitos
                if (groups[0].length === 0 || groups[1].length === 0) continue;

                const mse = this._calculateMse(groups, target);

                if (mse < bestSplit.score) {
                    bestSplit.score = mse;
                    bestSplit.feature = feature;
                    bestSplit.value = value;
                    bestSplit.groups = groups;
                }
            }
        }
        return bestSplit;
    }

    _calculateMse(groups, target) {
        let mse = 0;
        const totalSize = groups.reduce((sum, group) => sum + group.length, 0);
        if (totalSize === 0) return 0; // Evitar división por cero

        for (const group of groups) {
            if (group.length === 0) continue;
            const mean = group.reduce((sum, row) => sum + row[target], 0) / group.length;
            mse += (group.reduce((sum, row) => sum + (row[target] - mean) ** 2, 0) / totalSize);
        }
        return mse;
    }

    _split(dataset, feature, value) {
        const left = [];
        const right = [];
        for (const row of dataset) {
            if (row[feature] < value) {
                left.push(row);
            } else {
                right.push(row);
            }
        }
        return [left, right];
    }

    _toTerminal(group, target) {
        if (group.length === 0) return 0; // Manejar grupo vacío
        const outcomes = group.map(row => row[target]);
        return outcomes.reduce((sum, val) => sum + val, 0) / outcomes.length;
    }

    _buildTree(data, target, features, maxDepth, minSamples, depth) {
        // Si no hay datos, o si solo hay un tipo de valor en el objetivo, no se puede dividir
        if (data.length === 0 || new Set(data.map(row => row[target])).size === 1) {
            return this._toTerminal(data, target);
        }

        if (depth >= maxDepth || data.length <= minSamples) {
            return this._toTerminal(data, target);
        }

        const split = this._getBestSplit(data, target, features);

        // Si no se encontró un split válido (por ejemplo, todos los valores son iguales o grupos vacíos)
        if (split.score === Infinity || !split.feature) {
             return this._toTerminal(data, target);
        }

        const [left, right] = split.groups;
        // Si un split resulta en un grupo vacío, no es un split útil
        if (left.length === 0 || right.length === 0) {
            return this._toTerminal(data, target);
        }

        const node = {};
        node.feature = split.feature;
        node.value = split.value;
        node.left = this._buildTree(left, target, features, maxDepth, minSamples, depth + 1);
        node.right = this._buildTree(right, target, features, maxDepth, minSamples, depth + 1);
        node.samples = data.length; // Añadir número de muestras en este nodo
        node.prediction = this._toTerminal(data, target); // Predicción si este fuera un nodo terminal

        return node;
    }
}

// --- INSTANCIAS EN EL WORKER ---
const dataProcessor = new DataProcessor();
const matrixOps = new MatrixOperations(math); // Pasar math a MatrixOperations

// --- MANEJADOR DE MENSAJES DEL WORKER ---
self.onmessage = function(e) {
    const { type, payload } = e.data;

    try {
        let result;
        const ml = new MachineLearning(csvData, math); // Pasar math a MachineLearning

        switch (type) {
            case 'parseCsv':
                // El archivo se pasa como un Blob o File desde el hilo principal
                dataProcessor.getCsvData(payload.file, (cleanedData) => {
                    self.postMessage({ type: 'csvParsed', data: cleanedData.length }); // Solo enviar la longitud para no sobrecargar
                });
                return; // getCsvData es asíncrono, la respuesta se envía en el callback

            case 'addMatrices':
                result = matrixOps.add(payload.matrixA, payload.matrixB);
                self.postMessage({ type: 'matrixResult', operation: 'add', result });
                break;
            case 'subtractMatrices':
                result = matrixOps.subtract(payload.matrixA, payload.matrixB);
                self.postMessage({ type: 'matrixResult', operation: 'subtract', result });
                break;
            case 'multiplyMatrices':
                result = matrixOps.multiply(payload.matrixA, payload.matrixB);
                self.postMessage({ type: 'matrixResult', operation: 'multiply', result });
                break;
            case 'transposeMatrixA':
                result = matrixOps.transpose(payload.matrixA);
                self.postMessage({ type: 'matrixResult', operation: 'transpose', result });
                break;
            case 'inverseMatrixA':
                result = matrixOps.inverse(payload.matrixA);
                self.postMessage({ type: 'matrixResult', operation: 'inverse', result });
                break;
            case 'determinantMatrixA':
                result = matrixOps.determinant(payload.matrixA);
                self.postMessage({ type: 'matrixResult', operation: 'determinant', result });
                break;

            case 'viewCleanedCsv':
                // Enviar una porción de los datos o un mensaje para que el hilo principal los pida si es necesario
                self.postMessage({ type: 'csvDataForDisplay', data: csvData ? csvData.slice(0, 100) : [] }); // Enviar solo las primeras 100 filas
                break;

            case 'linearRegression':
                result = ml.linearRegression();
                self.postMessage({ type: 'mlResult', algorithm: 'linearRegression', result });
                break;
            case 'ridgeRegression':
                result = ml.ridgeRegression();
                self.postMessage({ type: 'mlResult', algorithm: 'ridgeRegression', result });
                break;
            case 'covarianceMatrix':
                result = ml.covarianceMatrix();
                self.postMessage({ type: 'mlResult', algorithm: 'covarianceMatrix', result });
                break;
            case 'multicollinearity':
                result = ml.multicollinearity();
                self.postMessage({ type: 'mlResult', algorithm: 'multicollinearity', result });
                break;
            case 'logisticRegression':
                result = ml.logisticRegression();
                self.postMessage({ type: 'mlResult', algorithm: 'logisticRegression', result });
                break;
            case 'cartTree':
                result = ml.cartTree();
                self.postMessage({ type: 'mlResult', algorithm: 'cartTree', result });
                break;

            default:
                self.postMessage({ type: 'error', message: 'Tipo de mensaje desconocido en el worker.' });
        }
    } catch (error) {
        self.postMessage({ type: 'error', message: error.message });
    }
};
