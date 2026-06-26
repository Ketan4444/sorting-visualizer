let array = [];
let animations = [];
let running = false;
let startTime = null;
let comparisons = 0;
let swaps = 0;
const delay = () => parseInt(document.getElementById("speed").value);

document.getElementById("arraySize").addEventListener("input", function() {
  document.getElementById("sizeVal").textContent = this.value;
  generateArray();
});
document.getElementById("speed").addEventListener("input", function() {
  document.getElementById("speedVal").textContent = this.value;
});

function generateArray() {
  if (running) return;
  const size = parseInt(document.getElementById("arraySize").value);
  array = Array.from({ length: size }, () => Math.floor(Math.random() * 340) + 20);
  renderBars(array);
  resetStats();
}

function renderBars(arr, highlights = {}) {
  const container = document.getElementById("bars");
  container.innerHTML = arr.map((v, i) =>
    `<div class="bar ${highlights[i] || ''}" style="height:${v}px"></div>`
  ).join("");
}

function resetStats() {
  comparisons = 0; swaps = 0;
  document.getElementById("compCount").textContent = 0;
  document.getElementById("swapCount").textContent = 0;
  document.getElementById("timeElapsed").textContent = "0ms";
}

async function startSort() {
  if (running) return;
  running = true;
  document.getElementById("sortBtn").disabled = true;
  document.getElementById("generateBtn").disabled = true;
  document.getElementById("stopBtn").disabled = false;
  resetStats();
  startTime = Date.now();

  const algo = document.getElementById("algorithm").value;
  const arr = [...array];

  if (algo === "bubble") await bubbleSort(arr);
  else if (algo === "selection") await selectionSort(arr);
  else if (algo === "insertion") await insertionSort(arr);
  else if (algo === "merge") await mergeSort(arr, 0, arr.length - 1);
  else if (algo === "quick") await quickSort(arr, 0, arr.length - 1);

  if (running) {
    renderBars(arr, Object.fromEntries(arr.map((_, i) => [i, 'sorted'])));
    document.getElementById("timeElapsed").textContent = `${Date.now() - startTime}ms`;
  }
  stopSort();
}

function stopSort() {
  running = false;
  document.getElementById("sortBtn").disabled = false;
  document.getElementById("generateBtn").disabled = false;
  document.getElementById("stopBtn").disabled = true;
}

async function sleep() { return new Promise(r => setTimeout(r, delay())); }

async function highlight(arr, ...indices) {
  const h = {}; indices.forEach(([i, cls]) => h[i] = cls);
  renderBars(arr, h);
  await sleep();
}

async function bubbleSort(arr) {
  for (let i = 0; i < arr.length - 1 && running; i++)
    for (let j = 0; j < arr.length - i - 1 && running; j++) {
      comparisons++; document.getElementById("compCount").textContent = comparisons;
      await highlight(arr, [j, 'comparing'], [j+1, 'comparing']);
      if (arr[j] > arr[j+1]) { [arr[j], arr[j+1]] = [arr[j+1], arr[j]]; swaps++; document.getElementById("swapCount").textContent = swaps; }
    }
}

async function selectionSort(arr) {
  for (let i = 0; i < arr.length - 1 && running; i++) {
    let min = i;
    for (let j = i + 1; j < arr.length && running; j++) {
      comparisons++; document.getElementById("compCount").textContent = comparisons;
      await highlight(arr, [i, 'comparing'], [j, 'comparing'], [min, 'swapping']);
      if (arr[j] < arr[min]) min = j;
    }
    if (min !== i) { [arr[i], arr[min]] = [arr[min], arr[i]]; swaps++; document.getElementById("swapCount").textContent = swaps; }
  }
}

async function insertionSort(arr) {
  for (let i = 1; i < arr.length && running; i++) {
    let key = arr[i], j = i - 1;
    while (j >= 0 && arr[j] > key && running) {
      comparisons++; document.getElementById("compCount").textContent = comparisons;
      arr[j+1] = arr[j]; j--;
      await highlight(arr, [j+1, 'comparing'], [i, 'swapping']);
      swaps++; document.getElementById("swapCount").textContent = swaps;
    }
    arr[j+1] = key;
  }
}

async function mergeSort(arr, l, r) {
  if (l >= r || !running) return;
  const m = Math.floor((l + r) / 2);
  await mergeSort(arr, l, m);
  await mergeSort(arr, m + 1, r);
  await merge(arr, l, m, r);
}

async function merge(arr, l, m, r) {
  const L = arr.slice(l, m+1), R = arr.slice(m+1, r+1);
  let i = 0, j = 0, k = l;
  while (i < L.length && j < R.length && running) {
    comparisons++; document.getElementById("compCount").textContent = comparisons;
    arr[k] = L[i] <= R[j] ? L[i++] : R[j++];
    await highlight(arr, [k, 'comparing']); k++;
  }
  while (i < L.length && running) { arr[k++] = L[i++]; }
  while (j < R.length && running) { arr[k++] = R[j++]; }
}

async function quickSort(arr, low, high) {
  if (low < high && running) {
    const pi = await partition(arr, low, high);
    await quickSort(arr, low, pi - 1);
    await quickSort(arr, pi + 1, high);
  }
}

async function partition(arr, low, high) {
  let pivot = arr[high], i = low - 1;
  for (let j = low; j < high && running; j++) {
    comparisons++; document.getElementById("compCount").textContent = comparisons;
    await highlight(arr, [j, 'comparing'], [high, 'swapping']);
    if (arr[j] < pivot) { i++; [arr[i], arr[j]] = [arr[j], arr[i]]; swaps++; document.getElementById("swapCount").textContent = swaps; }
  }
  [arr[i+1], arr[high]] = [arr[high], arr[i+1]];
  return i + 1;
}

generateArray();
