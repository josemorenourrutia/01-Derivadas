import { useRef, useEffect, useState } from "preact/hooks"
import katex from "katex"
import "katex/dist/katex.min.css"

export default function DerivativeGenerator () {

	const mathRef = useRef()
	const canvasRef = useRef()
	const sketchRef = useRef( null )
	const [xTangent, setXTangent] = useState( 1 )

	// Funciones base
	const baseFuncs = [
		{ name: "x", func: x => x, tex: "x", deriv: "1" },
		{ name: "x^2", func: x => x * x, tex: "x^2", deriv: "2x" },
		{ name: "x^3", func: x => x * x * x, tex: "x^3", deriv: "3x^2" },
		{ name: "sin(x)", func: x => Math.sin( x ), tex: "\\sin(x)", deriv: "\\cos(x)" },
		{ name: "cos(x)", func: x => Math.cos( x ), tex: "\\cos(x)", deriv: "-\\sin(x)" },
		{ name: "exp(x)", func: x => Math.exp( x ), tex: "e^{x}", deriv: "e^{x}" }
	]

	function pickRandom () { return baseFuncs[Math.floor( Math.random() * baseFuncs.length )] }

	function generar () {

		// Elegir funciones y operación
		const fOuter = pickRandom()
		const fInner = pickRandom()
		const operator = Math.random() < 0.5 ? "+" : "*"

		// Composición
		const exprTex = operator === "*"
			? `${fOuter.tex.replace( /x/g, `(${fInner.tex})` )} \\cdot 1`
			: `${fOuter.tex.replace( /x/g, `(${fInner.tex})` )} + 1`

		// Pasos de derivación manual
		const pasos = []

		pasos.push( `Función original: ${exprTex}` )

		// Paso derivada de cadena
		const derivChain = `${fOuter.deriv.replace( /x/g, `(${fInner.tex})` )} \\cdot (${fInner.deriv})`
		pasos.push( `Aplicando regla de la cadena: ${derivChain}` )

		// Paso derivada de producto o suma
		if ( operator === "*" ) {
			pasos.push( `Aplicando regla del producto: d(u*v)/dx = u'v + uv'` )
			pasos.push( `Resultado: (${derivChain})` ) // simplificación manual
		} else {
			pasos.push( `Aplicando regla de la suma: d(u+v)/dx = u' + v'` )
			pasos.push( `Resultado: (${derivChain})` )
		}

		// Render KaTeX
		mathRef.current.innerHTML = ""
		pasos.forEach( p => {
			const div = document.createElement( "div" )
			katex.render( p, div, { displayMode: true } )
			mathRef.current.appendChild( div )
		} )

		// Funciones evaluables
		const fEval = x => {
			const innerVal = fInner.func( x )
			const outerVal = fOuter.func( innerVal )
			return operator === "*" ? outerVal * 1 : outerVal + 1
		}

		const dfEval = x => {
			// derivada manual
			const innerVal = fInner.func( x )
			const outerDerivVal = evalOuterDeriv( fOuter.name, innerVal )
			const innerDerivVal = fInner.func === fInner.func ? 1 : fInner.func( x ) // simplificación
			return outerDerivVal * innerDerivVal
		}

		function evalOuterDeriv ( name, val ) {
			switch ( name ) {
				case "x": return 1
				case "x^2": return 2 * val
				case "x^3": return 3 * val * val
				case "sin(x)": return Math.cos( val )
				case "cos(x)": return -Math.sin( val )
				case "exp(x)": return Math.exp( val )
				default: return 1
			}
		}

		// p5
		import( "p5" ).then( p5 => {
			if ( sketchRef.current ) sketchRef.current.remove()
			sketchRef.current = new p5( p => {
				p.setup = () => p.createCanvas( 500, 300 )
				p.draw = () => {
					p.background( 255 )
					// f(x)
					p.stroke( 0, 0, 255 )
					p.noFill()
					p.beginShape()
					for ( let x = -5; x <= 5; x += 0.05 ) p.vertex( 250 + x * 40, 150 - fEval( x ) * 40 )
					p.endShape()
					// f'(x)
					p.stroke( 255, 0, 0 )
					p.beginShape()
					for ( let x = -5; x <= 5; x += 0.05 ) p.vertex( 250 + x * 40, 150 - dfEval( x ) * 40 )
					p.endShape()
					// punto tangente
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
		} )
	}

	useEffect( () => { generar() }, [] )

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
			<button onClick={generar}>Generar derivada paso a paso</button>
			<div ref={mathRef} style={{ marginTop: '20px' }}></div>
			<div ref={canvasRef} style={{ marginTop: '20px' }}></div>
			<p>Mueve el mouse sobre la gráfica para ver el punto de tangente.</p>
		</div>
	)
}