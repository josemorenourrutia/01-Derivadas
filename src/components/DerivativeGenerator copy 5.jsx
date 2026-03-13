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

		// 1️⃣ Generar funciones aleatorias y composición
		const baseFuncs = ["x", "x^2", "x^3", "sin(x)", "cos(x)", "exp(x)"]
		const outer = baseFuncs[Math.floor( Math.random() * baseFuncs.length )]
		const inner = baseFuncs[Math.floor( Math.random() * baseFuncs.length )]

		const expr = outer.replace( /x/g, `(${inner})` )

		// 2️⃣ Derivada simbólica
		const deriv = nerdamer( `diff(${expr},x)` )

		// 3️⃣ Pasos de la regla de la cadena
		const pasos = [
			`Función exterior: ${outer.replace( /x/g, "u" )} → derivada ${nerdamer( `diff(${outer},x)` ).toString().replace( /x/g, "u" )}`,
			`Función interior: ${inner} → derivada ${nerdamer( `diff(${inner},x)` ).toString()}`,
			`Derivada final: ${deriv.toString()}`
		]

		// 4️⃣ Renderizar f(x) y f'(x) con KaTeX
		mathRef.current.innerHTML = ""
		const fDiv = document.createElement( "div" )
		const dfDiv = document.createElement( "div" )
		mathRef.current.appendChild( fDiv )
		mathRef.current.appendChild( dfDiv )
		katex.render( `f(x) = ${nerdamer( expr ).toTeX()}`, fDiv, { displayMode: true } )
		katex.render( `f'(x) = ${deriv.toTeX()}`, dfDiv, { displayMode: true } )

		// Renderizar pasos
		pasos.forEach( p => {
			const div = document.createElement( "div" )
			katex.render( p, div, { displayMode: true } )
			mathRef.current.appendChild( div )
		} )

		// 5️⃣ Funciones evaluables para p5
		const f = x => parseFloat( nerdamer( expr ).evaluate( { x } ).text() )
		const df = x => parseFloat( nerdamer( deriv ).evaluate( { x } ).text() )

		// 6️⃣ Crear/actualizar p5
		const p5 = ( await import( "p5" ) ).default
		if ( sketchRef.current ) sketchRef.current.remove()

		sketchRef.current = new p5( p => {
			p.setup = () => p.createCanvas( 500, 300 )
			p.draw = () => {
				p.background( 255 )

				// f(x) en azul
				p.stroke( 0, 0, 255 )
				p.noFill()
				p.beginShape()
				for ( let x = -5; x <= 5; x += 0.05 )
					p.vertex( 250 + x * 40, 150 - f( x ) * 40 )
				p.endShape()

				// f'(x) en rojo
				p.stroke( 255, 0, 0 )
				p.beginShape()
				for ( let x = -5; x <= 5; x += 0.05 )
					p.vertex( 250 + x * 40, 150 - df( x ) * 40 )
				p.endShape()
			}
		}, canvasRef.current )

	}

	useEffect( () => { generar() }, [] )

	return (
		<div>
			<button onClick={generar}>Generar ejercicio</button>
			<div ref={mathRef} style={{ marginTop: '20px' }}></div>
			<div ref={canvasRef} style={{ marginTop: '20px' }}></div>
		</div>
	)
}