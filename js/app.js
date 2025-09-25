const form = document.querySelector('#productForm');
const nomeInput = document.querySelector('#nome');
const valorInput = document.querySelector('#valor');
const quantidadeInput = document.querySelector('#quantidadeEstoque');
const observacaoInput = document.querySelector('#observacao');
const tableBody = document.querySelector('#productTable tbody');

const API_URL = 'http://localhost:3000/produtos';
let editId = null;

async function fetchProducts() {
  try {
    const res = await fetch(API_URL);
    const produtos = await res.json();
    tableBody.innerHTML = '';

    produtos.forEach(produto => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${produto.id}</td>
        <td>${produto.nome}</td>
        <td>${produto.valor}</td>
        <td>${produto.quantidadeEstoque}</td>
        <td>${produto.observacao}</td>
        <td>
          <button onclick="editProduct(${produto.id})">Editar</button>
          <button onclick="deleteProduct(${produto.id})">Excluir</button>
        </td>
      `;
      tableBody.appendChild(tr);
    });
  } catch (err) {
    console.error('Erro ao buscar produtos:', err);
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const produto = {
    nome: nomeInput.value,
    valor: parseFloat(valorInput.value),
    quantidadeEstoque: parseInt(quantidadeInput.value),
    observacao: observacaoInput.value
  };

  try {
    let res;
    if (editId) {
      produto.id = editId;
      res = await fetch(`${API_URL}/${editId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(produto)
      });
      editId = null;
    } else {
       res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(produto)
      });
    }

    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    
    form.reset();
    fetchProducts();
  } catch (err) {
    console.error('Erro ao salvar produto:', err);
  }
});

async function editProduct(id) {
  try {
    const res = await fetch(`${API_URL}/${id}`);
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    const produto = await res.json();

    nomeInput.value = produto.nome;
    valorInput.value = produto.valor;
    quantidadeInput.value = produto.quantidadeEstoque;
    observacaoInput.value = produto.observacao;
    editId = produto.id;
  } catch (err) {
    console.error('Erro ao carregar produto para edição:', err);
  }
}

async function deleteProduct(id) {
  if (!confirm('Deseja realmente excluir este produto?')) return;

  try {
    const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    fetchProducts(); // Atualiza tabela
  } catch (err) {
    console.error('Erro ao deletar produto:', err);
  }
}

fetchProducts();