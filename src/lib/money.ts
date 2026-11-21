export function pesosToCentavos(input:string): number | null{
    const match = /^(\d{1,7})(?:\.(\d{1,2}))?$/.exec(input.trim())

    if (!match) return null
    const pesos =Number(match[1])
    const centavos =match[2]? Number(match[2].padEnd(2,'0')):0

    return pesos * 100 +centavos
}

const peso = new Intl.NumberFormat ('en-PH',{style: 'currency', currency:'PHP'})

export function formatCentavos (centavos:number): string {
    return peso.format(centavos /100)
}

