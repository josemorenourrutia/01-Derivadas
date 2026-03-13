import { useRef, useEffect } from "preact/hooks"

import katex from "katex"
import "katex/dist/katex.min.css"

export default function DerivativeGenerator () {

	const canvasRef = useRef( null )
	const mathRef = useRef( null )

	useEffect( () => {

		katex.render(
			"f(x)=\\sin(x^2)",
			mathRef.current,
			{ displayMode: true }
		)

	}, [] )

	let sketch = null

	async function generar () {

		const nerdamer = ( await import( "nerdamer" ) ).default
		await import( "nerdamer/Calculus" )

		const p5 = ( await import( "p5" ) ).default

		const expr = "sin(x^2)"

		const deriv = nerdamer( `diff(${expr},x)` ).toString()

		// katex.render(
		// 	"f(x)=\\sin(x^2)",
		// 	mathRef.current,
		// 	{ displayMode: true }
		// )

		// mathRef.current.innerHTML = `
		// $f(x)=${expr}$
		// $f'(x)=${deriv}$
		// `

		// if ( window.renderMathInElement ) {
		// 	renderMathInElement( mathRef.current )
		// }

		const f = x => Math.sin( x * x )

		if ( sketch ) {
			sketch.remove()
		}

		sketch = new p5( p => {

			p.setup = () => {
				p.createCanvas( 500, 300 )
			}

			p.draw = () => {

				p.background( 255 )

				p.stroke( 0, 0, 255 )
				p.noFill()

				p.beginShape()

				for ( let x = -5; x <= 5; x += 0.05 ) {

					const y = f( x )

					p.vertex(
						250 + x * 40,
						150 - y * 40
					)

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

			<button onClick={generar}>
				Generar ejercicio
			</button>

			<div
				ref={mathRef}
				style="margin-top:20px"
			></div>

			<div
				ref={canvasRef}
				style="margin-top:20px"
			></div>

		</div>

	)
}