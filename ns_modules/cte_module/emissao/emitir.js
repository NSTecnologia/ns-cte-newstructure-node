const nsAPI = require('../../api_module/nsAPI')
const util = require('../../api_module/util')

class Response {
    constructor({ status, motivo, chCTe, nsRec, erros}) {
        this.status = status;
        this.motivo = motivo;
        this.chCTe = chCTe;
        this.nsRec = nsRec;
        this.erros = erros;
    }
}

async function sendPostRequest(conteudo, url) {

    try {
        let responseAPI = new Response(await nsAPI.PostRequest(url, conteudo))
        return responseAPI
    }

    catch (error) {
        util.gravarLinhaLog("[ERRO_EMISSAO]: " + error)
        return error
    }
}

module.exports = { sendPostRequest }