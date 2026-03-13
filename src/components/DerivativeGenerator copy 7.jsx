import { useRef, useEffect, useState } from "preact/hooks"
import katex from "katex"
import "katex/dist/katex.min.css"

export default function DerivativeGenerator () {

	const mathRef = useRef()
	const canvasRef = useRef()
	const sketchRef = useRef( null )
	const [xTangent, setXTangent] = useState( 1 ) // posición inicial del punto de tangente

	async function generar () {

		const nerdamer = ( await import( "nerdamer" ) ).default
		await import( "nerdamer/Calculus" )
		await import( "nerdamer/Algebra" )

		const baseFuncs = ["x", "x^2", "x^3", "sin(x)", "cos(x)", "exp(x)"]

		// Generar composición y combinaciones aleatorias
		const f1 = baseFuncs[Math.floor( Math.random() * baseFuncs.length )]
		const f2 = baseFuncs[Math.floor( Math.random() * baseFuncs.length )]
		const f3 = baseFuncs[Math.floor( Math.random() * baseFuncs.length )]
		const operators = ["+", "-", "*", "/"]
		const op1 = operators[Math.floor( Math.random() * operators.length )]
		const op2 = operators[Math.floor( Math.random() * operators.length )]

		const expr = `(${f1.replace( /x/g, `(${f2})` )}) ${op1} (${f3})`

		const deriv = nerdamer( `diff(${expr},x)` )

		// Crear pasos detallados
		const pasos = []

		pasos.push( `Función original: ${expr}` )

		// Analizar la expresión para explicar reglas
		// Simplificación básica para demostración
		if ( op1 === "*" || op1 === "/" ) {
			pasos.push( `Aplicar regla de ${op1 === "*" ? "producto" : "cociente"}:` )
			pasos.push( `f(x) = (${f1.replace( /x/g, '(' + f2 + ')' )}) ${op1} (${f3})` )
			if ( op1 === "*" ) {
				pasos.push( `Derivada: (${deriv.toString()}) = (d(${f1( f2 )})/dx)*(${f3}) + (${f1( f2 )})*d(${f3})/dx` )
			} else {
				pasos.push( `Derivada: (${deriv.toString()}) = (d(${f1( f2 )})/dx)*(${f3}) - (${f1( f2 )})*d(${f3})/dx / (${f3})^2` )
			}
		} else {
			pasos.push( `Aplicar regla de la cadena:` )
			pasos.push( `f(x) = ${expr}` )
			pasos.push( `Derivada: ${deriv.toString()}` )
		}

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

		// Funciones evaluables
		const fEval = x => parseFloat( nerdamer( expr ).evaluate( { x } ).text() )
		const dfEval = x => parseFloat( nerdamer( deriv ).evaluate( { x } ).text() )

		// Crear/actualizar p5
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
				for ( let x = -5; x <= 5; x += 0.05 )
					p.vertex( 250 + x * 40, 150 - fEval( x ) * 40 )
				p.endShape()
				// f'(x) rojo
				p.stroke( 255, 0, 0 )
				p.beginShape()
				for ( let x = -5; x <= 5; x += 0.05 )
					p.vertex( 250 + x * 40, 150 - dfEval( x ) * 40 )
				p.endShape()
				// punto de tangente
				p.stroke( 0, 150, 0 )
				p.fill( 0, 150, 0 )
				const y = fEval( xTangent )
				p.ellipse( 250 + xTangent * 40, 150 - y * 40, 8, 8 )
				// recta tangente
				const slope = dfEval( xTangent )
				p.stroke( 150, 0, 150 )
				p.noFill()
				p.line(
					0, 150 - ( y + slope * ( -5 - xTangent ) ) * 40,
					500, 150 - ( y + slope * ( 5 - xTangent ) ) * 40
				)
			}
		}, canvasRef.current )

	}

	useEffect( () => { generar() }, [] )

	// Control del punto de tangente
	useEffect( () => {
		const handler = e => {
			if ( sketchRef.current ) {
				const rect = sketchRef.current.canvas.getBoundingClientRect()
				const mouseX = ( ( e.clientX - rect.left ) - 250 ) / 40
				setXTangent( mouseX )
			}
		}
		window.addEventListener( "mousemove", handler )
		return () => window.removeEventListener( "mousemove", handler )
	}, [] )

	return (
		<div>
			<button onClick={generar}>Generar ejercicio definitivo</button>
			<div ref={mathRef} style={{ marginTop: '20px' }}></div>
			<div ref={canvasRef} style={{ marginTop: '20px' }}></div>
			<p>Mueve el mouse sobre la gráfica para ver el punto de tangente.</p>
		</div>
	)
}