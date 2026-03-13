import { useRef, useEffect } from "preact/hooks"
import katex from "katex"
import "katex/dist/katex.min.css"

export default function DerivativeGenerator () {

	const mathRef = useRef()
	const canvasRef = useRef()
	const sketchRef = useRef( null )

	async function generar () {

		// Import dinámico de Nerdamer
		const nerdamer = ( await import( "nerdamer" ) ).default
		await import( "nerdamer/Calculus" )
		await import( "nerdamer/Algebra" )

		// Funciones base para combinaciones
		const baseFuncs = ["x", "x^2", "x^3", "sin(x)", "cos(x)", "exp(x)"]

		// Generar composición y posibles productos/cocientes
		const f1 = baseFuncs[Math.floor( Math.random() * baseFuncs.length )]
		const f2 = baseFuncs[Math.floor( Math.random() * baseFuncs.length )]
		const f3 = baseFuncs[Math.floor( Math.random() * baseFuncs.length )]

		// Construcción aleatoria de expresión
		const operators = ["+", "-", "*", "/"]
		const op1 = operators[Math.floor( Math.random() * operators.length )]
		const op2 = operators[Math.floor( Math.random() * operators.length )]

		// Composición de funciones
		let expr = `(${f1.replace( /x/g, `(${f2})` )}) ${op1} (${f3})`

		// Derivada simbólica
		const deriv = nerdamer( `diff(${expr},x)` )

		// Generar pasos automáticos
		const pasos = []
		pasos.push( `Función original: ${expr}` )
		pasos.push( `Derivada usando regla de la cadena, producto y cociente:` )
		pasos.push( deriv.toString() ) // Para simplificación podemos usar toTeX

		// Render KaTeX
		mathRef.current.innerHTML = ""
		const fDiv = document.createElement( "div" )
		const dfDiv = document.createElement( "div" )
		mathRef.current.appendChild( fDiv )
		mathRef.current.appendChild( dfDiv )
		katex.render( `f(x) = ${nerdamer( expr ).toTeX()}`, fDiv, { displayMode: true } )
		katex.render( `f'(x) = ${deriv.toTeX()}`, dfDiv, { displayMode: true } )

		pasos.forEach( p => {
			const div = document.createElement( "div" )
			katex.render( p, div, { displayMode: true } )
			mathRef.current.appendChild( div )
		} )

		// Funciones evaluables para p5
		const f = x => parseFloat( nerdamer( expr ).evaluate( { x } ).text() )
		const df = x => parseFloat( nerdamer( deriv ).evaluate( { x } ).text() )

		// Crear o actualizar p5
		const p5 = ( await import( "p5" ) ).default
		if ( sketchRef.current ) sketchRef.current.remove()

		sketchRef.current = new p5( p => {
			p.setup = () => p.createCanvas( 500, 300 )
			p.draw = () => {
				p.background( 255 )
				// f(x) azul
				p.stroke( 0, 0, 255 )
				p.noFill()
				p.beginShape()
				for ( let x = -5; x <= 5; x += 0.05 ) p.vertex( 250 + x * 40, 150 - f( x ) * 40 )
				p.endShape()
				// f'(x) rojo
				p.stroke( 255, 0, 0 )
				p.beginShape()
				for ( let x = -5; x <= 5; x += 0.05 ) p.vertex( 250 + x * 40, 150 - df( x ) * 40 )
				p.endShape()
			}
		}, canvasRef.current )
	}

	useEffect( () => { generar() }, [] )

	return (
		<div>
			<button onClick={generar}>Generar ejercicio avanzado</button>
			<div ref={mathRef} style={{ marginTop: '20px' }}></div>
			<div ref={canvasRef} style={{ marginTop: '20px' }}></div>
		</div>
	)
}