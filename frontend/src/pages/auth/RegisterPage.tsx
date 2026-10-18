import AuthLayout from "./components/AuthLayout";
import registerImage from "../../images/register_img.png";

export default function(){
    return (
       <AuthLayout
            imageSrc={registerImage}
            subtitle="Your next adventure starts here"
            title="Where the mountains meet the stars."
            quote="Beyond the trails, beyond the noise — find your own kind of freedom."
       >
            <div></div>
       </AuthLayout> 
    );
}