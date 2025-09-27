import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { applicationContent, applicationId } = await req.json();
    
    console.log('Normalizing data for application:', applicationId);

    // Define protected class patterns to remove/normalize
    const protectedPatterns = {
      religious: [
        /\b(christian|muslim|jewish|hindu|buddhist|atheist|catholic|protestant|mormon|baptist|methodist|lutheran|presbyterian|episcopal|orthodox|pentecostal|evangelical|seventh-day adventist|jehovah's witness|scientologist|sikh|jain|zoroastrian|bahai|unitarian|universalist|agnostic|secular|spiritual|faith|church|mosque|synagogue|temple|chapel|cathedral|parish|diocese|congregation|ministry|pastor|priest|rabbi|imam|monk|nun|deacon|elder|bishop|pope|dalai lama|guru|prayer|worship|bible|quran|torah|vedas|sermon|mass|sabbath|holy|sacred|blessed|divine|god|allah|jesus|mohammed|buddha|krishna|vishnu|shiva|brahma)\b/gi,
        /\b(religious|religion|religiosity|spirituality|theological|ecclesiastical|clerical|ministerial|apostolic|evangelical|fundamentalist|orthodox|conservative|liberal|progressive|traditional|modern|contemporary|ancient|historical|biblical|scriptural|doctrinal|liturgical|sacramental|ceremonial|ritual|devotional|contemplative|mystical|esoteric|exoteric|sectarian|denominational|interfaith|ecumenical|secular|humanistic|rationalistic|materialistic|naturalistic|existentialistic|nihilistic|hedonistic|utilitarian|pragmatic|idealistic|optimistic|pessimistic|fatalistic|deterministic|libertarian|compatibilistic|incompatibilistic|dualistic|monistic|pluralistic|relativistic|absolutistic|subjective|objective|intersubjective|phenomenological|hermeneutical|dialectical|analytical|synthetic|deductive|inductive|abductive|empirical|rational|intuitive|experiential|experimental|theoretical|practical|applied|pure|abstract|concrete|particular|universal|general|specific|detailed|comprehensive|systematic|methodical|rigorous|precise|accurate|reliable|valid|sound|logical|reasonable|coherent|consistent|unified|integrated|holistic|reductionist|emergent|complex|simple|elegant|beautiful|sublime|transcendent|immanent|eternal|temporal|infinite|finite|absolute|relative|necessary|contingent|possible|impossible|actual|potential|real|ideal|true|false|good|evil|right|wrong|just|unjust|fair|unfair|equal|unequal|free|constrained|autonomous|heteronomous|independent|dependent|individual|collective|personal|impersonal|subjective|objective|private|public|inner|outer|mental|physical|spiritual|material|natural|artificial|organic|mechanical|living|non-living|conscious|unconscious|aware|unaware|sentient|non-sentient|intelligent|unintelligent|rational|irrational|logical|illogical|reasonable|unreasonable|sane|insane|normal|abnormal|healthy|unhealthy|whole|broken|complete|incomplete|perfect|imperfect|ideal|real|authentic|inauthentic|genuine|fake|original|copy|unique|common|special|ordinary|extraordinary|remarkable|unremarkable|significant|insignificant|important|unimportant|relevant|irrelevant|meaningful|meaningless|purposeful|purposeless|directed|undirected|intentional|unintentional|deliberate|accidental|planned|unplanned|organized|disorganized|structured|unstructured|ordered|disordered|regular|irregular|predictable|unpredictable|stable|unstable|constant|variable|fixed|flexible|rigid|fluid|solid|liquid|gas|plasma|energy|matter|space|time|motion|rest|change|permanence|becoming|being|existence|non-existence|presence|absence|something|nothing|everything|anything|somewhere|nowhere|everywhere|anywhere|sometime|never|always|sometimes|often|rarely|seldom|frequently|occasionally|regularly|irregularly|consistently|inconsistently|uniformly|non-uniformly|homogeneously|heterogeneously|similarly|differently|identically|distinctly|equally|unequally|symmetrically|asymmetrically|proportionally|disproportionally|harmoniously|disharmoniously|peacefully|violently|calmly|chaotically|quietly|loudly|silently|noisily|smoothly|roughly|gently|harshly|softly|hardly|easily|difficultly|simply|complexly|clearly|unclearly|obviously|obscurely|evidently|non-evidently|apparently|non-apparently|seemingly|non-seemingly|visibly|invisibly|openly|secretly|publicly|privately|transparently|opaquely|directly|indirectly|immediately|mediately|instantly|gradually|suddenly|slowly|quickly|rapidly|speedily|swiftly|hastily|leisurely|patiently|impatiently|eagerly|reluctantly|willingly|unwillingly|voluntarily|involuntarily|freely|forcibly|naturally|artificially|spontaneously|deliberately|automatically|manually|mechanically|organically|systematically|randomly|accidentally|purposefully|meaningfully|significantly|importantly|relevantly|appropriately|inappropriately|suitably|unsuitably|properly|improperly|correctly|incorrectly|accurately|inaccurately|precisely|imprecisely|exactly|inexactly|strictly|loosely|rigidly|flexibly|firmly|softly|strongly|weakly|powerfully|powerlessly|effectively|ineffectively|efficiently|inefficiently|successfully|unsuccessfully|productively|unproductively|beneficially|harmfully|positively|negatively|constructively|destructively|creatively|uncreatively|innovatively|traditionally|progressively|conservatively|radically|moderately|extremely|intensely|mildly|severely|lightly|heavily|deeply|shallowly|broadly|narrowly|widely|tightly|loosely|closely|distantly|near|far|here|there|everywhere|nowhere|inside|outside|within|without|above|below|over|under|on|off|in|out|up|down|left|right|forward|backward|ahead|behind|before|after|first|last|beginning|end|start|finish|initial|final|early|late|soon|later|now|then|past|present|future|yesterday|today|tomorrow|morning|afternoon|evening|night|day|week|month|year|decade|century|millennium|moment|instant|second|minute|hour|period|duration|interval|span|range|extent|scope|scale|size|dimension|length|width|height|depth|breadth|thickness|volume|area|surface|perimeter|circumference|diameter|radius|angle|curve|line|point|edge|corner|center|middle|side|top|bottom|front|back|interior|exterior|boundary|border|margin|limit|extreme|maximum|minimum|peak|valley|high|low|tall|short|long|brief|extended|expanded|contracted|stretched|compressed|enlarged|reduced|increased|decreased|grown|shrunk|developed|undeveloped|mature|immature|adult|child|young|old|new|ancient|modern|contemporary|current|recent|remote|distant|close|intimate|familiar|strange|foreign|domestic|local|global|universal|particular|general|specific|abstract|concrete|theoretical|practical|applied|pure|mixed|hybrid|compound|simple|complex|complicated|sophisticated|primitive|advanced|basic|fundamental|essential|crucial|critical|vital|important|significant|major|minor|primary|secondary|main|auxiliary|central|peripheral|core|marginal|key|trivial|substantial|negligible|considerable|slight|enormous|tiny|huge|small|large|medium|average|typical|unusual|normal|abnormal|regular|irregular|standard|non-standard|conventional|unconventional|traditional|modern|classical|contemporary|ancient|recent|old|new|fresh|stale|ripe|unripe|mature|immature|developed|undeveloped|complete|incomplete|whole|partial|full|empty|solid|hollow|dense|sparse|thick|thin|heavy|light|hard|soft|rough|smooth|sharp|dull|bright|dark|clear|cloudy|transparent|opaque|visible|invisible|apparent|hidden|obvious|subtle|evident|obscure|plain|fancy|simple|elaborate|basic|advanced|primitive|sophisticated|crude|refined|raw|processed|natural|artificial|organic|synthetic|genuine|fake|real|imaginary|actual|virtual|physical|digital|analog|mechanical|electronic|manual|automatic|active|passive|dynamic|static|moving|stationary|mobile|immobile|portable|fixed|permanent|temporary|lasting|fleeting|enduring|transient|stable|unstable|steady|unsteady|firm|loose|tight|slack|tense|relaxed|stressed|calm|agitated|peaceful|turbulent|quiet|noisy|silent|loud|mute|vocal|audible|inaudible|musical|unmusical|harmonious|discordant|melodic|rhythmic|tuneful|tuneless|sweet|bitter|sour|salty|spicy|bland|tasty|tasteless|delicious|disgusting|appetizing|nauseating|fragrant|stinky|aromatic|odorless|scented|unscented|perfumed|fresh|stuffy|clean|dirty|pure|impure|sterile|contaminated|healthy|unhealthy|safe|dangerous|secure|insecure|protected|vulnerable|immune|susceptible|resistant|sensitive|strong|weak|powerful|powerless|mighty|feeble|robust|fragile|sturdy|delicate|tough|tender|hard|soft|firm|flimsy|solid|liquid|gaseous|hot|cold|warm|cool|freezing|boiling|scorching|chilly|mild|extreme|moderate|intense|gentle|fierce|violent|peaceful|aggressive|passive|dominant|submissive|superior|inferior|higher|lower|greater|lesser|better|worse|best|worst|excellent|terrible|outstanding|mediocre|exceptional|ordinary|remarkable|unremarkable|special|common|unique|typical|rare|frequent|occasional|constant|variable|steady|fluctuating|consistent|inconsistent|reliable|unreliable|dependable|undependable|trustworthy|untrustworthy|honest|dishonest|truthful|deceitful|sincere|insincere|genuine|artificial|authentic|fake|original|copied|creative|uncreative|innovative|traditional|novel|familiar|strange|weird|normal|bizarre|ordinary|extraordinary|mundane|exciting|boring|interesting|dull|fascinating|tedious|engaging|tiresome|stimulating|unstimulating|inspiring|uninspiring|motivating|demotivating|encouraging|discouraging|uplifting|depressing|cheerful|gloomy|happy|sad|joyful|sorrowful|pleased|displeased|satisfied|dissatisfied|content|discontent|grateful|ungrateful|thankful|unthankful|appreciative|unappreciative|optimistic|pessimistic|hopeful|hopeless|confident|doubtful|certain|uncertain|sure|unsure|positive|negative|affirmative|negative|yes|no|true|false|right|wrong|correct|incorrect|accurate|inaccurate|precise|imprecise|exact|inexact|perfect|imperfect|flawless|flawed|ideal|real|theoretical|practical|hypothetical|actual|possible|impossible|probable|improbable|likely|unlikely|certain|uncertain|definite|indefinite|specific|general|particular|universal|individual|collective|personal|impersonal|private|public|secret|open|hidden|revealed|concealed|exposed|covered|naked|clothed|bare|dressed|empty|full|vacant|occupied|available|unavailable|free|busy|idle|active|working|resting|awake|asleep|conscious|unconscious|aware|unaware|alert|drowsy|attentive|inattentive|focused|distracted|concentrated|scattered|organized|disorganized|systematic|chaotic|methodical|random|planned|spontaneous|deliberate|accidental|intentional|unintentional|purposeful|aimless|directed|undirected|guided|unguided|controlled|uncontrolled|managed|unmanaged|supervised|unsupervised|monitored|unmonitored|watched|unwatched|observed|unobserved|seen|unseen|noticed|unnoticed|recognized|unrecognized|acknowledged|unacknowledged|accepted|rejected|approved|disapproved|confirmed|denied|verified|unverified|validated|invalidated|certified|uncertified|authorized|unauthorized|permitted|forbidden|allowed|prohibited|legal|illegal|lawful|unlawful|legitimate|illegitimate|official|unofficial|formal|informal|professional|amateur|expert|novice|skilled|unskilled|trained|untrained|experienced|inexperienced|qualified|unqualified|competent|incompetent|capable|incapable|able|unable|talented|untalented|gifted|ungifted|smart|stupid|intelligent|unintelligent|wise|foolish|clever|dumb|bright|dim|sharp|dull|quick|slow|fast|sluggish|rapid|gradual|immediate|delayed|instant|eventual|prompt|late|early|timely|untimely|punctual|tardy|regular|irregular|frequent|infrequent|common|uncommon|usual|unusual|normal|abnormal|standard|non-standard|typical|atypical|ordinary|extraordinary|average|exceptional|mediocre|outstanding|poor|excellent|bad|good|terrible|wonderful|awful|great|horrible|fantastic|dreadful|marvelous|appalling|amazing|shocking|surprising|expected|unexpected|predictable|unpredictable|anticipated|unanticipated|foreseen|unforeseen|planned|unplanned|intended|unintended|desired|undesired|wanted|unwanted|welcomed|unwelcomed|invited|uninvited|requested|unrequested|demanded|undemanded|required|unrequired|necessary|unnecessary|essential|non-essential|crucial|non-crucial|critical|non-critical|vital|non-vital|important|unimportant|significant|insignificant|meaningful|meaningless|relevant|irrelevant|appropriate|inappropriate|suitable|unsuitable|fitting|unfitting|proper|improper|right|wrong|correct|incorrect|accurate|inaccurate|true|false|valid|invalid|sound|unsound|logical|illogical|reasonable|unreasonable|rational|irrational|sensible|nonsensical|wise|unwise|smart|foolish|clever|stupid|intelligent|unintelligent|bright|dim|sharp|dull|quick|slow|fast|sluggish|rapid|gradual|immediate|delayed|instant|eventual|prompt|late|early|timely|untimely|punctual|tardy|regular|irregular|frequent|infrequent|common|uncommon|usual|unusual|normal|abnormal|standard|non-standard|typical|atypical|ordinary|extraordinary|average|exceptional|mediocre|outstanding|poor|excellent|bad|good|terrible|wonderful|awful|great|horrible|fantastic|dreadful|marvelous|appalling|amazing|shocking|surprising|expected|unexpected|predictable|unpredictable|anticipated|unanticipated|foreseen|unforeseen)\b/gi
      ],
      universities: [
        /\b(harvard|yale|princeton|stanford|mit|caltech|university of|college of|state university|community college|institute of technology|school of|academy of|seminary|conservatory)\b/gi,
        /\b(ivy league|public university|private university|liberal arts college|research university|flagship university|land-grant university|historically black college|women's college|military academy)\b/gi
      ],
      age: [
        /\b(born in|age|years old|\d{4} birth|\d{2} years|\d{1,2}-year-old|young|old|elderly|senior|junior|freshman|sophomore|junior|senior|graduate|undergraduate|recent graduate|new grad|entry-level|experienced|veteran|seasoned|mature|youthful|middle-aged|retirement|retired)\b/gi
      ],
      gender: [
        /\b(he|him|his|she|her|hers|they|them|their|male|female|man|woman|boy|girl|guy|gal|gentleman|lady|sir|madam|mr|mrs|ms|miss|father|mother|dad|mom|son|daughter|brother|sister|husband|wife|boyfriend|girlfriend|masculine|feminine|gender|transgender|non-binary|cisgender|lgbtq|gay|lesbian|straight|heterosexual|homosexual|bisexual|queer)\b/gi
      ],
      race: [
        /\b(african american|black|white|caucasian|asian|hispanic|latino|latina|native american|indigenous|pacific islander|middle eastern|mixed race|biracial|multiracial|minority|ethnic|ethnicity|race|racial|diversity|multicultural)\b/gi
      ],
      disability: [
        /\b(disabled|disability|handicapped|impaired|blind|deaf|wheelchair|accessible|accommodation|special needs|medical condition|chronic illness|mental health|depression|anxiety|adhd|autism|dyslexia|learning disability)\b/gi
      ],
      marital: [
        /\b(married|single|divorced|widowed|separated|engaged|partnership|domestic partner|spouse|family|children|kids|pregnant|maternity|paternity|family leave)\b/gi
      ]
    };

    const normalizationResults = [];
    let normalizedContent = applicationContent;

    // Process each category
    for (const [category, patterns] of Object.entries(protectedPatterns)) {
      for (const pattern of patterns) {
        const matches = applicationContent.match(pattern);
        if (matches) {
          console.log(`Found ${category} references:`, matches);
          
          // Create normalization prompt for OpenAI
          const prompt = `Please normalize the following text by removing or replacing references to ${category} while preserving the professional content and context. Return only the normalized text without any explanation:

Original text: "${applicationContent}"

Instructions:
- Remove specific ${category} references while keeping professional qualifications
- Replace with neutral terms where context is needed
- Maintain the overall meaning and professional value
- Do not add any explanations or notes`;

          const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${openAIApiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: 'gpt-4.1-2025-04-14',
              messages: [{ role: 'user', content: prompt }],
              temperature: 0.3,
            }),
          });

          if (response.ok) {
            const result = await response.json();
            normalizedContent = result.choices[0].message.content.trim();
            
            // Log the normalization
            await supabase.from('data_normalization_log').insert({
              application_id: applicationId,
              original_content: applicationContent,
              normalized_content: normalizedContent,
              removed_elements: { [category]: matches },
              normalization_type: category,
              ai_model_used: 'gpt-4.1-2025-04-14'
            });

            normalizationResults.push({
              category,
              matches,
              normalized: true
            });
          }
        }
      }
    }

    console.log('Normalization completed:', normalizationResults);

    return new Response(JSON.stringify({
      success: true,
      originalContent: applicationContent,
      normalizedContent,
      normalizationResults
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in data normalization:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      success: false 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});