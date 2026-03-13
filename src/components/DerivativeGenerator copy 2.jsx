import { useRef, useEffect } from "preact/hooks"
import katex from "katex"
import "katex/dist/katex.min.css"

export default function DerivativeGenerator () {

	const mathRef = useRef()

	useEffect( () => {

		katex.render(
			"f(x)=\\sin(x^2)",
			mathRef.current,
			{ displayMode: true }
		)

	}, [] )

	return <div ref={mathRef}></div>
}