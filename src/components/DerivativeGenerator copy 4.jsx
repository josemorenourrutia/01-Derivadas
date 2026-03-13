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

		// Funciones base aleatorias
		const funcs = ["x^2", "sin(x)", "cos(x)", "exp(x)", "x^3 + 2*x", "sin(x^2)"]
		const fExpr = funcs[Math.floor( Math.random() * funcs.length )]

		// Derivada simbólica
		const deriv = nerdamer( `diff(${fExpr},x)` )

		// Convertir a LaTeX
		const fLatex = nerdamer( fExpr ).toTeX()
		const dLatex = deriv.toTeX()

		// Renderizar con KaTeX
		mathRef.current.innerHTML = ""
		const fDiv = document.createElement( "div" )
		const dfDiv = document.createElement( "div" )
		mathRef.current.appendChild( fDiv )
		mathRef.current.appendChild( dfDiv )
		katex.render( `f(x) = ${fLatex}`, fDiv, { displayMode: true } )
		katex.render( `f'(x) = ${dLatex}`, dfDiv, { displayMode: true } )

		// Crear funciones evaluables para p5
		const f = x => parseFloat( nerdamer( fExpr ).evaluate( { x } ).text() )
		const df = x => parseFloat( nerdamer( deriv ).evaluate( { x } ).text() )

		// Eliminar sketch anterior
		if ( sketchRef.current ) {
			sketchRef.current.remove()
		}

		// Crear nuevo sketch p5
		const p5 = ( await import( "p5" ) ).default
		sketchRef.current = new p5( p => {

			p.setup = () => {
				p.createCanvas( 500, 300 )
			}

			p.draw = () => {

				p.background( 255 )

				// f(x) en azul
				p.stroke( 0, 0, 255 )
				p.noFill()
				p.beginShape()
				for ( let x = -5; x <= 5; x += 0.05 ) {
					p.vertex( 250 + x * 40, 150 - f( x ) * 40 )
				}
				p.endShape()

				// f'(x) en rojo
				p.stroke( 255, 0, 0 )
				p.beginShape()
				for ( let x = -5; x <= 5; x += 0.05 ) {
					p.vertex( 250 + x * 40, 150 - df( x ) * 40 )
				}
				p.endShape()

			}

		}, canvasRef.current )

	}

	useEffect( () => {
		generar()
	}, [] )

	return (
		<div>
			<button onClick={generar}>Generar ejercicio</button>
			<div ref={mathRef} style={{ marginTop: '20px' }}></div>
			<div ref={canvasRef} style={{ marginTop: '20px' }}></div>
		</div>
	)
}