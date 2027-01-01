const MASTER_URL = "http://localhost:8000";

const loadBtn = document.getElementById("loadBtn");
const statusText = document.getElementById("status");
const bookList = document.getElementById("bookList");
const nodeList = document.getElementById("nodeList");

function createElement(tag, text, className = "") {
    const element = document.createElement(tag);
    element.textContent = text;
    element.className = className;
    return element;
}

function createNodeCard(node) {
    const card = createElement("div", `${node.node}`);
    return card;
}

function createBookCard(book, index) {
    const item = document.createElement("li");
    item.style.animationDelay = `${index * 0.08}s`;
    item.append(
        createElement("h2", book.title),
        createElement("p", `${book.author} · ${book.year}`)
    );
    return item;
}

async function loadNodes(slaveNodeURL) {
    try {
        const response = await fetch(slaveNodeURL);
        const nodes = await response.json();
        nodeList.replaceChildren(...nodes.map(createNodeCard));
    } catch {
        nodeList.replaceChildren(createElement("div", "Master node unreachable", "node down"));
    }
}

async function askMasterNode() {
    try {
        const response = await fetch(`${MASTER_URL}/books`);
        const data = await response.json();
        if (!response.ok || !data.url) {
            throw new Error(data.message ?? "Master did not return a slave URL");
        }
        await loadBooks(data.url);
    } catch (error) {
        console.error("Error asking master node:", error);
        statusText.textContent = "Could not reach a slave node through the master.";
    }
}

async function loadBooks(slaveNodeURL) {
    console.log("Button clicked")
    console.log("inside Load books")

    loadBtn.disabled = true;
    loadBtn.textContent = "Loading...";
    statusText.textContent = "";
    bookList.replaceChildren();

    try {
        const response = await fetch(slaveNodeURL);
        const data = await response.json();
        if (!response.ok) throw new Error(data.message);

        console.log("Slave response: ", JSON.stringify(data));

        statusText.textContent = `Served by ${data.node}`;

        if (!Array.isArray(data.books)) {
            throw new Error("Books from backend is not an array");
        }
        bookList.append(...data.books.map(createBookCard));
    } catch (error) {
        console.error(error);
        statusText.textContent = "Could not load books. Check the master and slave nodes.";
    } finally {
        loadBtn.disabled = false;
        loadBtn.textContent = "Show Books";
    }
}

loadBtn.addEventListener("click", askMasterNode);
askMasterNode();
// setInterval(askMasterNode, 10000);
