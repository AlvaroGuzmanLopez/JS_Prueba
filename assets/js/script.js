
let dataDiario
let dataHistoria
let tipo
let chartInstance = null;
let creado = false;
const result = document.querySelector('#resultado');

async function api_moneda() {
    try {
        const response = await fetch('https://mindicador.cl/api');
        dataDiario = await response.json();        

        const selectMoneda = document.querySelector('#selector');
        for (const key in dataDiario) {
            if (dataDiario[key].unidad_medida === 'Pesos') {
                const option = document.createElement('option');
                option.textContent = dataDiario[key].codigo;
                selectMoneda.appendChild(option);
            }        
        }

    } catch (error) {

       
        result.textContent = `Error: ${error.message}`;
        
    }
}

api_moneda();


async function api_historico(tipo) {

    try {
        const response = await fetch(`https://mindicador.cl/api/${tipo}`);

        if (!response.ok) {
            // Si el estado no es 200-299, lanzamos un error manual al bloque catch
            throw new Error(`HTTP error! Status: ${response.status} - ${response.statusText}`);
        }
        dataHistoria = await response.json();       

        

    } catch (error) {

       result.textContent = `Error: ${error.message}`;
        
    }
}


const boton = document.querySelector('#boton');


boton.addEventListener('click', async () => {

    tipo = document.querySelector('#selector').value;
    const numero = Number(document.querySelector('#numero').value);

    if (isNaN(numero) || numero <= 0) {

        result.textContent = 'Por favor, ingrese un número válido mayor que cero.';
        return;

    } else {

        await api_historico(tipo);
    
        const resultado = numero / dataDiario[tipo].valor;
        result.textContent = `Resultado: ${resultado.toFixed(2)} ${tipo}`;  

        // Llama a la función para ejecutar la inserción
       
        crearCanvas();

        await renderGrafica();
    }

    

});



async function getAndCreateDataToChart() {

   
    const serieOrdenada = dataHistoria.serie.slice().sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

    const ultimos10 = serieOrdenada.slice(-10);

    const labels = ultimos10.map((item) => { return item.fecha.split('T')[0]; });

    const data = ultimos10.map((item) => { return Number(item.valor); });

    const datasets = [
    {
    label: dataHistoria.nombre,
    borderColor: "rgb(255, 99, 132)",
    data
    }
    ];

    return { labels, datasets };
}

async function renderGrafica() {
    const data = await getAndCreateDataToChart();
    const config = {
    type: "line",
    data
    };
    const myChart = document.querySelector("#myChart");
    myChart.style.backgroundColor = "white";

    // destruir instancia anterior si existe
    if (chartInstance) {
        chartInstance.destroy();
        chartInstance = null;
    }

    // crear nueva instancia y guardarla
    chartInstance = new Chart(myChart, config);
}


function crearCanvas() {

    if (creado) {

        return;

    }else {
    
        creado = true;

        const canvas = document.createElement('canvas');
        canvas.id = 'myChart';    
        const contenedor = document.querySelector('#grafico');         
        contenedor.appendChild(canvas);
        
    }
}




