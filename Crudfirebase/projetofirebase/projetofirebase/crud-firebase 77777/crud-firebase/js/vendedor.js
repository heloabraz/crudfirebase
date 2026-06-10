
const ref = db.ref("vendedor");
let editando = null;
$("#salvar").click(function(e){
e.preventDefault();
let id=$("#id").val().trim();
let nome=$("#nome").val().trim();
let salario=$("#salario").val().trim();
let cargo=$("#cargo").val();
if(nome===""||salario===""||cargo===""){alert("Preencha todos os campos!");return;}
if(editando){ref.child(editando).update({nome,salario,cargo}); editando=null;}
else if(id!==""){ref.child(id).set({nome,salario,cargo});}
else{ref.push({nome,salario,cargo});}
limpar();
});
$("#consultar").click(function(){
let id=$("#id").val().trim();
if(id===""){alert("Informe o ID");return;}
ref.child(id).once("value",s=>{
if(!s.exists()) return alert("Registro não encontrado");
let r=s.val(); editando=s.key;
$("#id").val(editando); $("#nome").val(r.nome); $("#salario").val(r.salario); $("#cargo").val(r.cargo);
});
});
ref.on("value",d=>{
$("#lista").html(`<tr><th>ID</th><th>Nome</th><th>Salário</th><th>Cargo</th><th>Opções</th></tr>`);
d.forEach(i=>{let r=i.val(),id=i.key;
$("#lista").append(`<tr><td>${id}</td><td>${r.nome}</td><td>${r.salario}</td><td>${r.cargo}</td><td><button class="editar btn btn-warning btn-sm" data-id="${id}" data-nome="${r.nome}" data-salario="${r.salario}" data-cargo="${r.cargo}">Editar</button> <button class="deletar btn btn-danger btn-sm" data-id="${id}">Excluir</button></td></tr>`);
});
$(".editar").click(function(){editando=$(this).data("id"); $("#id").val(editando); $("#nome").val($(this).data("nome")); $("#salario").val($(this).data("salario")); $("#cargo").val($(this).data("cargo"));});
$(".deletar").click(function(){ref.child($(this).data("id")).remove();});
});
function limpar(){ $("#id,#nome,#salario").val(""); $("#cargo").val(""); }
