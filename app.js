// Minimal premium interactivity + demo data
const demoUsers = {};
// create root
const rootId = 'root-user';
demoUsers[rootId] = { userId: rootId, username: 'You', downlines: [], parentId: null, commissionBalance: 0.0, level: 0 };

// helper to create demo members
function createMember(parentId, name){
  const id = crypto.randomUUID().split('-')[0];
  demoUsers[id] = { userId: id, username: name, downlines: [], parentId: parentId, commissionBalance: 0.0, level: demoUsers[parentId].level+1 };
  demoUsers[parentId].downlines.push(id);
  return id;
}

// build some demo tree
const a = createMember(rootId, 'Alice');
createMember(rootId, 'Bob');
createMember(rootId, 'Carol');
createMember(a, 'Dave');
createMember(a, 'Eve');

// DOM refs
const treeRoot = document.getElementById('tree-root');
const viewing = document.getElementById('viewing');
const statBalance = document.getElementById('stat-balance');
const statDownline = document.getElementById('stat-downline');

// render tree (3 levels)
function renderTree(startId){
  treeRoot.innerHTML = '';
  viewing.textContent = demoUsers[startId].username;
  const rootNode = renderNode(startId);
  treeRoot.appendChild(rootNode);
}

function renderNode(id){
  const member = demoUsers[id];
  const wrapper = document.createElement('div');
  wrapper.style.display = 'flex';
  wrapper.style.flexDirection = 'column';
  wrapper.style.alignItems = 'center';
  // node
  const node = document.createElement('div');
  node.className = 'tree-node';
  node.innerHTML = `<div class="name">${member.username}</div><div class="id text-xs font-mono" style="opacity:0.7">${member.userId}</div><div style="font-size:12px;margin-top:6px">₹${member.commissionBalance.toFixed(2)}</div>`;
  node.onclick = () => { renderTree(id); updateStats(id); };
  wrapper.appendChild(node);

  if(member.downlines.length>0){
    const connector = document.createElement('div');
    connector.className = 'connector';
    connector.style.marginTop = '8px';
    wrapper.appendChild(connector);

    const row = document.createElement('div');
    row.className = 'tree-row';
    member.downlines.forEach(childId=>{
      const childWrapper = renderNode(childId);
      row.appendChild(childWrapper);
    });
    wrapper.appendChild(row);
  }
  return wrapper;
}

function updateStats(id){
  // count downlines
  let total = 0;
  function count(u){
    demoUsers[u].downlines.forEach(d=>{
      total++; count(d);
    });
  }
  count(id);
  statDownline.textContent = total;
  statBalance.textContent = '₹' + demoUsers[id].commissionBalance.toFixed(2);
}

// buttons
document.getElementById('guest-btn').addEventListener('click', ()=>{
  renderTree(rootId);
  updateStats(rootId);
  showMessage('Signed in as Guest (demo).');
});
document.getElementById('expand-btn').addEventListener('click', ()=>{
  // expand by adding random demo nodes
  createMember(rootId, 'X' + Math.floor(Math.random()*90+10));
  renderTree(rootId);
  updateStats(rootId);
});
document.getElementById('export-btn').addEventListener('click', ()=>{
  // export simple CSV of users
  let csv = 'userId,username,parentId,level\n';
  Object.values(demoUsers).forEach(u=> csv += `${u.userId},${u.username},${u.parentId||''},${u.level}\n`);
  const blob = new Blob([csv], {type: 'text/csv'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'matrix_users.csv'; a.click();
  URL.revokeObjectURL(url);
});

// register demo member
document.getElementById('register-btn').addEventListener('click', ()=>{
  const name = document.getElementById('new-name').value.trim() || ('User' + Math.floor(Math.random()*900+100));
  createMember(rootId, name);
  renderTree(rootId);
  updateStats(rootId);
  document.getElementById('new-name').value = '';
  showMessage('Member registered (demo).');
});

// login btn demo
document.getElementById('login-btn').addEventListener('click', ()=>{
  renderTree(rootId);
  updateStats(rootId);
  showMessage('Welcome back — demo login.');
});

function showMessage(msg, timeout=3000){
  const el = document.createElement('div');
  el.innerText = msg;
  el.style.position = 'fixed';
  el.style.left = '50%';
  el.style.transform = 'translateX(-50%)';
  el.style.bottom = '24px';
  el.style.padding = '10px 14px';
  el.style.background = 'linear-gradient(90deg,#ff2d96,#6b21a8)';
  el.style.borderRadius = '10px';
  el.style.boxShadow = '0 8px 30px rgba(107,33,168,0.12)';
  document.body.appendChild(el);
  setTimeout(()=> el.remove(), timeout);
}

// initial demo
renderTree(rootId);
updateStats(rootId);
