import React from 'react'
import { MynaHero } from './components/myna-hero'

const Hero = ({ onStart }) => {
    return (
        <div>
            <MynaHero onStart={onStart} />
        </div>
    )
}

export default Hero