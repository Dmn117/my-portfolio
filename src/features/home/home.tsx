import SkillBAtch from '../../components/skill-batch/skill-batch';
import './home.css';


function Home() {
    return (
        <section>
            <h4>&gt;_ ~/portfolio</h4>
                <h1>Juan Manuel Romero Proa</h1>
                
                <h2>Construyo <span>APIs</span>, 
                    diseno <span>arquitecturas</span> 
                    y resuelvo <span>problemas complejos</span>
                </h2>

                <ul>
                    <SkillBAtch skill='NodeJs'/>
                    <SkillBAtch skill='BunJs'/>
                    <SkillBAtch skill='React'/>
                    <SkillBAtch skill='Angular'/>
                    <SkillBAtch skill='TypeScript'/>
                    <SkillBAtch skill='Docker'/>
                    <SkillBAtch skill='Cloudflare'/>
                    <SkillBAtch skill='SQL'/>
                    <SkillBAtch skill='No SQL'/>
                </ul>
        </section>
    )
}


export default Home;
