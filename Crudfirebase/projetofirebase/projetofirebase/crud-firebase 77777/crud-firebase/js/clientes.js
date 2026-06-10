const ref = db.ref("clientes");

let editando = null;

function atualizarBotao() {
    if (editando) {
        $("#salvar")
            .text("Atualizar")
            .removeClass("btn-primary")
            .addClass("btn-warning");
    } else {
        $("#salvar")
            .text("Salvar")
            .removeClass("btn-warning")
            .addClass("btn-primary");
    }
}

$("#salvar").click(function (e) {
    e.preventDefault();

    let idValor = $("#id").val().trim();
    let nome = $("#nome").val().toUpperCase();
    let email = $("#email").val().toLowerCase();
    let telefone = $("#telefone").val().trim();

    if (nome === "" || email === "" || telefone === "") {
        alert('Preencha todos os campos');
        return;
    }

    if (editando) {
        ref.child(editando).update({ nome, email, telefone });
        editando = null;
    } else if (idValor !== "") {
        ref.child(idValor).set({ nome, email, telefone });
    } else {
        ref.push({ nome, email });
    }

    limpar();
    atualizarBotao();
});

$("#consultar").click(function () {
    let idConsulta = $("#id").val().trim();
    let nomeConsulta = $("#nome").val().trim();

    if (idConsulta !== "") {
        ref.child(idConsulta).once("value", snapshot => {
            if (!snapshot.exists()) {
                alert("Registro não encontrado");
                return;
            }

            let reg = snapshot.val();
            editando = snapshot.key;
            $("#id").val(editando);
            $("#nome").val(reg.nome);
            $("#email").val(reg.email);
            $("#telefone").val(reg.telefone || "");
            atualizarBotao();
        });
        return;
    }

    if (nomeConsulta === "") {
        alert("Informe o nome ou o ID para consultar");
        return;
    }

    let nomeUpper = nomeConsulta.toUpperCase();
    ref.once("value", snapshot => {
        let encontrado = null;

        snapshot.forEach(child => {
            let reg = child.val();
            if (reg.nome && reg.nome.toUpperCase() === nomeUpper) {
                encontrado = { id: child.key, reg };
                return true;
            }
        });

        if (!encontrado) {
            alert("Registro não encontrado");
            return;
        }

        editando = encontrado.id;
        $("#id").val(encontrado.id);
        $("#nome").val(encontrado.reg.nome);
        $("#email").val(encontrado.reg.email);
        atualizarBotao();
    });
});

ref.on("value", dados_tabela => {
    $("#lista").html(`
        <tr>
            <th>ID</th>
            <th>Nome</th>
            <th>E-mail</th><th>Telefone</th>
            <th>Opções</th>
        </tr>
    `);

    dados_tabela.forEach(registro => {
        let reg = registro.val();
        let id = registro.key;

        $("#lista").append(`
            <tr>
                <td>${id}</td>
                <td>${reg.nome}</td>
                <td>${reg.email}</td><td>${reg.telefone || ""}</td>
                <td>
                    <button type="button" class="btn btn-warning btn-sm editar"
                        data-id="${id}"
                        data-nome="${reg.nome}"
                        data-email="${reg.email}">
                        Editar
                    </button>
                    <button type="button" class="btn btn-danger btn-sm deletar ms-1"
                        data-id="${id}">
                        Excluir
                    </button>
                </td>
            </tr>
        `);
    });

    $(".editar").click(function() {
        editando = $(this).data("id");

        $("#id").val(editando);
        $("#nome").val($(this).data("nome"));
        $("#email").val($(this).data("email"));
        atualizarBotao();
    });

    $(".deletar").click(function() {
        let id = $(this).data("id");
        if (editando === id) {
            editando = null;
            limpar();
            atualizarBotao();
        }
        ref.child(id).remove();
    });
});

function limpar() {
    $("#id").val("");
    $("#nome").val("");
    $("#email").val("");
    $("#telefone").val("");
}

