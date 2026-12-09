import {
  Braces,
  Database,
  ShieldCheck,
  Server,
  GitBranch,
  Radio,
  BrainCircuit,
  Globe,
  Users,
  Layers,
} from 'lucide-react';
export function ProjectArt({ index = 0 }: { index?: number }) {
  const type = index % 6;
  return (
    <div className={`project-art art-${type}`} aria-hidden="true">
      <div className="art-grid" />
      {type === 0 || type === 2 ? (
        <div className="art-dashboard">
          <div className="art-sidebar">
            <span className="art-logo">
              <Layers size={14} />
            </span>
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="art-dashboard-main">
            <div className="art-topline">
              <span>{type === 0 ? 'Competition Hub' : 'SalamGym'}</span>
              <span className="art-avatar">CB</span>
            </div>
            <div className="art-stat-row">
              <div>
                <Users size={12} />
                <span>Organizations</span>
              </div>
              <div>
                <ShieldCheck size={12} />
                <span>Access control</span>
              </div>
              <div>
                <Layers size={12} />
                <span>Workflows</span>
              </div>
            </div>
            <div className="art-table">
              <i />
              <i />
              <i />
            </div>
          </div>
        </div>
      ) : type === 1 || type === 5 ? (
        <div className="art-network">
          <div className="art-node top">
            <Globe size={17} />
            <span>API Gateway</span>
          </div>
          <div className="art-network-line" />
          <div className="art-node-row">
            {[Server, type === 5 ? Radio : ShieldCheck, Database].map((Icon, i) => (
              <div className="art-node" key={i}>
                <Icon size={18} />
                <span>{['Service A', type === 5 ? 'Kafka' : 'Auth', 'Database'][i]}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="art-code">
          <div>
            <BrainCircuit size={24} />
            <span>{type === 3 ? 'Spring AI' : 'Text classification'}</span>
          </div>
          <p>
            <span className="accent">{type === 3 ? 'assistant' : 'classifier'}</span>.process(input)
          </p>
          <div className="art-code-lines">
            <i />
            <i />
            <i />
          </div>
          <div className="art-code-footer">
            {type === 3 ? <Braces size={14} /> : <GitBranch size={14} />}{' '}
            {type === 3 ? 'tools · memory · context' : 'العربية · Darija · Français'}
          </div>
        </div>
      )}
      <span className="art-label">CONCEPT VIEW</span>
    </div>
  );
}
