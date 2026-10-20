import './skill-batch.css'
import type { SkillBatchProps } from './skill-batch.interface';


function SkillBAtch(props: SkillBatchProps) {
    return (
        <div className='SkillBatch'>
            <span>{props.skill}</span>
        </div>
    )
}



export default SkillBAtch;