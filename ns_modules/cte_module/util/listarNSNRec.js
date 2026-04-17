const nsAPI = require('../../api_module/nsAPI')
const url = "https://cte.v2.ns.eti.br/util/list/nsrecs"

class Body {
    constructor(chCTe) {
        this.chCTe = chCTe;
    }
}

class Response {
    constructor({ status, motivo, nsRecs, erros }) {
        this.status = status;
        this.motivo = motivo;
        this.nsRecs = nsRecs;
        this.erros = erros
    }
}

async function sendPostRequest(conteudo) {

    try {

        let responseAPI = new Response(await nsAPI.PostRequest(url, conteudo))
        return responseAPI

    }

    catch (error) {
        gravarLinhaLog("[ERRO_LISTAGEM_NSREC]: " + error)
    }

}

module.exports = { Body, sendPostRequest }
