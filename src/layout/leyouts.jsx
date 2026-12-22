import { Outlet } from "react-router-dom"
import Fotter from "../page/Fotter"
import Headers from "../page/Headers"


function leyouts() {
    return (
        <div>
            <Headers />
            <div>
                <Outlet />
            </div>
            <Fotter />
        </div>
    )
}

export default leyouts;