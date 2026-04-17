const nsAPI = require('../../api_module/nsAPI')

const url = "https://cte.v2.ns.eti.br/cte/stats/300"

class Body {
    constructor(licencaCnpj, chCTe, tpAmb, versao) {
        this.licencaCnpj = licencaCnpj;
        this.chCTe = chCTe;
        this.tpAmb = tpAmb;
        this.versao = versao;
    }
}

class Response {
    constructor({ status, motivo, retConsSitCTe, erros }) {
        this.status = status;
        this.motivo = motivo;
        this.retConsSitCTe = retConsSitCTe;
        this.erros = erros
    }
}

async function sendPostRequest(conteudo) {

    try {

        let responseAPI = new Response(await nsAPI.PostRequest(url, conteudo))
        return responseAPI

    }

    catch (error) {
        gravarLinhaLog("[ERRO_CONSULTA_SITUACAO]: " + error)
    }

}

module.exports = { Body, sendPostRequest }