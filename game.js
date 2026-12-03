'use strict';
const $ = id => document.getElementById(id);
const ladders = new Map([[4,14],[12,22],[23,38],[36,47],[48,62],[64,77],[78,89]]);
const slides = new Map([[9,3],[18,7],[31,20],[43,32],[56,45],[69,58],[83,72],[95,84]]);
const bombs = new Set([16,21,29,33,39,41,49,54,60,63,67,75,80,82,87,92,94,98,99]);
// Each line contains a topic, a question, the correct answer and two distractors.
const pool = `지구과학|태양계에서 가장 큰 행성은 무엇일까요?|목성|지구|토성
생명과학|식물이 광합성을 할 때 공기에서 흡수하는 기체는?|이산화 탄소|산소|질소
물리|소리가 전달될 수 없는 곳은 어디일까요?|진공|바닷물|공기
화학|얼음이 녹아 물이 되는 변화는?|융해|응고|승화
지구과학|지구의 자전 때문에 나타나는 현상은?|낮과 밤의 반복|달 표면의 운석 충돌|태양의 수소 핵융합
생명과학|우리 몸에서 혈액을 온몸으로 보내는 기관은?|심장|위|폐
물리|자석의 같은 극끼리 가까이하면 어떻게 될까요?|서로 밀어낸다|서로 끌어당긴다|두 극이 사라진다
화학|물의 화학식은 무엇일까요?|H₂O|CO₂|O₂
지구과학|스스로 빛을 내는 천체는 무엇일까요?|태양|달|금성
생명과학|올챙이가 자라면 어떤 동물이 될까요?|개구리|도마뱀|거북
물리|전류의 세기를 나타내는 단위는?|암페어|미터|킬로그램
화학|액체가 기체로 변하는 현상은?|기화|응고|융해
지구과학|공기 중 가장 많은 양을 차지하는 기체는?|질소|산소|이산화 탄소
생명과학|식물에서 물을 주로 흡수하는 부분은?|뿌리|꽃잎|열매
물리|빛을 여러 색으로 나누는 데 쓰는 기구는?|프리즘|저울|나침반
화학|소금물에서 물을 증발시키면 남는 물질은?|소금|설탕|녹말
지구과학|태양에 가장 가까운 행성은?|수성|화성|해왕성
생명과학|곤충의 다리는 모두 몇 개일까요?|6개|8개|4개
물리|물체를 지구 중심 쪽으로 끌어당기는 힘은?|중력|마찰력|부력
화학|산성 용액에서 파란색 리트머스 종이의 색은?|빨간색|초록색|검은색
지구과학|마그마가 식어 굳으면 어떤 암석이 될까요?|화성암|퇴적암|변성암
생명과학|물고기가 물속에서 호흡할 때 쓰는 기관은?|아가미|지느러미|비늘
물리|소리의 높낮이를 결정하는 것은?|진동수|진폭|물체의 색
화학|기체가 액체로 변하는 현상은?|액화|승화|기화
지구과학|지구의 자연 위성은 무엇일까요?|달|화성|태양
생명과학|잎을 초록색으로 보이게 하는 색소는?|엽록소|헤모글로빈|멜라닌
물리|빛과 소리 중 공기에서 더 빠른 것은?|빛|소리|두 속도가 같다
화학|철이 녹슬 때 철과 결합하는 기체는?|산소|헬륨|아르곤
지구과학|지진이 지구 내부에서 처음 발생한 지점은?|진원|진앙|분화구
생명과학|포유류에 속하는 동물은?|고래|상어|참치
물리|거울에서 빛이 되돌아 나오는 현상은?|반사|굴절|흡수
화학|순수한 물이 1기압에서 끓는 온도는?|100 ℃|0 ℃|50 ℃
지구과학|태양계에서 붉은 행성이라 불리는 것은?|화성|천왕성|수성
생명과학|사람의 폐에서 기체 교환이 일어나는 작은 주머니는?|폐포|성대|식도
물리|시간당 이동한 거리를 나타내는 양은?|속력|질량|부피
화학|고체에서 기체로 바로 변하는 물질의 예는?|승화하는 드라이아이스|녹는 얼음|끓는 물
물리|힘의 크기를 나타내는 단위는?|뉴턴|줄|와트
물리|달리던 버스가 멈출 때 몸이 앞으로 쏠리는 까닭은?|관성|부력|자기력
물리|미끄러지는 상자에 작용하는 마찰력의 방향은?|미끄러지는 방향의 반대|항상 연직 위쪽|미끄러지는 방향과 같다
물리|같은 힘으로 누를 때 압력이 더 큰 경우는?|닿는 면적이 작을 때|닿는 면적이 클 때|면적과 관계없이 같다
물리|물속의 압력은 수면에서 깊이 내려갈수록 어떻게 될까요?|커진다|작아진다|항상 일정하다
물리|물에 잠긴 공에 물이 가하는 부력은 어느 방향일까요?|위쪽|아래쪽|항상 동쪽
물리|늘어난 용수철이 원래 길이로 돌아가려는 힘은?|탄성력|중력|마찰력
물리|한 물체에 오른쪽으로 5 N, 왼쪽으로 3 N이 작용하면 합력은?|오른쪽 2 N|왼쪽 2 N|오른쪽 8 N
물리|힘이 평형을 이루는 두 힘의 방향은?|서로 반대|서로 수직|서로 같다
물리|정지한 물체가 움직이기 시작했다면 무엇이 변했을까요?|속도|반드시 질량|반드시 부피
물리|자전거가 60 m를 10초에 달렸다면 평균 속력은?|6 m/s|0.6 m/s|600 m/s
물리|원 모양 트랙을 한 바퀴 돌아 출발점에 서면 변위의 크기는?|0 m|트랙의 둘레|트랙의 지름
물리|같은 질량의 공 두 개 중 운동 에너지가 큰 것은?|더 빠른 공|더 느린 공|두 공이 항상 같다
물리|질량이 같은 책을 들 때 중력 위치 에너지가 더 커지는 곳은?|더 높은 선반|더 낮은 선반|높이와 무관하다
물리|도르래의 축이 천장에 고정되어 있으면 무엇을 바꾸기 쉬울까요?|힘을 주는 방향|물체의 질량|중력의 방향
물리|시소가 도는 중심을 무엇이라고 할까요?|받침점|작용점|무게 단위
물리|긴 빗면으로 같은 높이까지 짐을 올리면 이동 거리는?|길어진다|짧아진다|0이 된다
물리|뜨거운 국에 금속 숟가락을 꽂으면 손잡이까지 열이 전해지는 방식은?|전도|대류|증발
물리|끓는 물에서 따뜻한 물이 위로 올라가 열을 옮기는 방식은?|대류|반사|굴절
물리|햇빛이 우주 공간을 지나 지구에 열을 전달하는 방식은?|복사|전도|대류
물리|온도가 다른 두 물체를 붙이면 열은 어느 쪽으로 이동할까요?|높은 온도에서 낮은 온도로|낮은 온도에서 높은 온도로|질량이 큰 쪽으로만
물리|금속 다리의 이음매에 틈을 두는 주된 까닭은?|온도 변화에 따른 팽창 때문|빛을 통과시키기 위해|다리의 질량을 늘리기 위해
물리|온도를 재는 기구는?|온도계|검류계|풍속계
물리|전구가 켜지려면 전지와 전구를 이은 길은 어떤 상태여야 할까요?|끊김 없이 이어져야 한다|반드시 한쪽이 끊겨야 한다|전지 양 끝이 모두 떠 있어야 한다
물리|전구 두 개를 한 줄로 직렬 연결하면 무엇이 같을까요?|두 전구를 지나는 전류|전구 각각의 저항|전구 각각의 밝기
물리|병렬 연결한 두 전구의 양 끝에서 항상 같은 양은?|전압|전류|소비 전력
물리|전압의 단위는?|볼트|암페어|옴
물리|전기 저항의 단위는?|옴|볼트|줄
물리|저항이 일정할 때 저항 양 끝의 전압을 두 배로 하면 전류는?|두 배가 된다|절반이 된다|그대로다
물리|보통 전선의 안쪽에 구리를 쓰는 까닭은?|전류가 잘 흐른다|전류가 전혀 흐르지 않는다|자석에 강하게 붙는다
물리|전선의 겉을 고무로 감싸는 까닭은?|전류가 밖으로 흐르기 어렵게 한다|전선의 전압을 높인다|구리의 질량을 줄인다
물리|전류가 흐르는 직선 도선 주위에 생기는 것은?|자기장|소금 결정|진공층
물리|전자석이 붙잡은 쇠붙이를 놓게 하는 가장 간단한 방법은?|코일의 전류를 끊는다|전류를 더 세게 한다|코일을 더 감는다
물리|전동 선풍기가 주로 바꾸는 에너지는?|전기 에너지를 운동 에너지로|운동 에너지를 화학 에너지로|빛에너지를 핵에너지로
물리|발전기에서 코일과 자석을 서로 움직여 얻는 것은?|전기 에너지|화학 연료|새로운 원소
물리|번개가 친 뒤 천둥이 메아리로 다시 들리는 까닭은?|소리가 지형에 반사돼서|소리가 빛으로 바뀌어서|공기가 사라져서
물리|같은 높이의 소리를 더 크게 낼 때 커지는 진동의 성질은?|진폭|진동 주기|진동수
물리|진동이 1초에 100번 반복된다면 진동수는?|100 Hz|10 Hz|1 Hz
물리|물결에서 이웃한 두 마루 사이의 거리는?|파장|진폭|주기
물리|줄을 위아래로 흔들어 오른쪽으로 파동을 보낼 때 줄의 진동 방향은?|위아래|오른쪽으로만|왼쪽으로만
물리|평면거울에서 입사각이 30°라면 반사각은?|30°|60°|90°
물리|정지한 평면거울 앞으로 1 m 다가가면 나와 상 사이의 거리는?|2 m 줄어든다|1 m 늘어난다|그대로다
물리|물에 비스듬히 담근 빨대가 꺾여 보이는 까닭은?|빛의 굴절|소리의 회절|물의 증발
물리|가운데가 두꺼운 볼록 렌즈에 평행한 빛을 비추면?|한곳으로 모인다|사방으로 퍼진다|모두 되돌아온다
물리|흰 스크린 한곳에 빨강과 초록 빛을 비슷한 세기로 겹치면?|노란빛|파란빛|검은빛
물리|불투명한 물체 뒤에 그림자가 생기는 주된 까닭은?|빛이 곧게 가다가 막혀서|공기가 빛을 밀어서|그림자가 빛을 내서
물리|현미경에서 눈을 가까이 대고 보는 렌즈는?|접안렌즈|대물렌즈|반사경
물리|질량 20 g, 부피 10 cm³인 물체의 밀도는?|2 g/cm³|0.5 g/cm³|200 g/cm³
물리|전력이 10 W인 기기가 3초 동안 소비한 에너지는?|30 J|13 J|3 J
물리|공기 저항이 없을 때 같은 높이에서 동시에 놓은 쇠공과 나무공은?|동시에 땅에 닿는다|쇠공이 먼저 닿는다|나무공이 먼저 닿는다
화학|물질을 이루는 원자 가운데 종류가 같은 것을 가리키는 말은?|원소|혼합물|용매
화학|원소 기호 Fe가 나타내는 원소는?|철|플루오린|은
화학|원소 기호 Na가 나타내는 원소는?|나트륨|네온|니켈
화학|원소 기호 Cu가 나타내는 원소는?|구리|칼슘|탄소
화학|원소 기호 Au가 나타내는 원소는?|금|은|아르곤
화학|염소의 원소 기호를 바르게 쓴 것은?|Cl|CL|cl
화학|원자에서 양전하를 띠는 입자는?|양성자|중성자|전자
화학|원자핵 주위에 있는 음전하를 띤 입자는?|전자|양성자|중성자
화학|전기적으로 중성인 원자에서 수가 같은 두 입자는?|양성자와 전자|양성자와 중성자|전자와 분자
화학|원자의 원자 번호를 정하는 것은?|양성자 수|중성자 수|분자 수
화학|같은 원소의 동위 원소끼리 서로 다른 것은?|중성자 수|양성자 수|원소 기호
화학|원자가 전자를 잃으면 무엇이 될까요?|양이온|음이온|중성자
화학|주기율표의 세로줄을 무엇이라 할까요?|족|주기|층
화학|산소 분자 O₂ 하나를 이루는 산소 원자의 수는?|2개|1개|4개
화학|이산화 탄소 분자 CO₂ 하나에 포함된 원자는 모두 몇 개일까요?|3개|2개|4개
화학|암모니아 분자 NH₃ 하나에 들어 있는 수소 원자의 수는?|3개|1개|4개
화학|철과 달리 물이 화합물인 까닭은?|서로 다른 원소가 결합해서|항상 액체여서|원자가 한 종류뿐이어서
화학|여러 물질이 섞인 혼합물의 예는?|공기|순수한 금|순수한 산소
화학|소금물에서 용질에 해당하는 것은?|소금|물|소금물 전체
화학|설탕을 녹일 때 용매 역할을 하는 것은?|설탕을 녹이는 물|녹아 있는 설탕|설탕물 전체
화학|물 90 g에 소금 10 g을 모두 녹인 용액의 질량 퍼센트 농도는?|10%|9%|90%
화학|온도가 일정할 때 용질이 더 이상 녹지 않는 용액은?|포화 용액|희석 용액|순수한 용매
화학|같은 양의 각설탕을 잘게 부수면 물에 더 빨리 녹는 주된 까닭은?|물에 닿는 면적이 커져서|설탕의 질량이 늘어서|설탕이 다른 물질로 변해서
화학|방 안 한쪽에 뿌린 향수 냄새가 점차 퍼지는 현상은?|확산|응고|침전
화학|거름종이로 물과 모래를 분리할 수 있는 까닭은?|모래 알갱이가 구멍보다 커서|모래가 자석에 붙어서|물이 거름종이에서 얼어서
화학|철가루와 모래를 분리할 때 이용하기 좋은 성질은?|자석에 붙는 성질|끓는점 차이|빛의 색깔
화학|끓는점 차이를 이용해 액체 혼합물을 분리하는 방법은?|증류|체질|자석 분리
화학|수성 사인펜 잉크의 색소를 종이 위에서 분리하는 방법은?|크로마토그래피|원심 분리|거름
화학|분별 깔때기로 물과 식용유를 나눌 수 있는 이유는?|서로 섞이지 않고 층이 나뉘어서|둘 다 고체여서|둘의 밀도가 완전히 같아서
화학|물에 뜬 얼음의 밀도는 액체 물과 비교하면?|더 작다|더 크다|정확히 같다
화학|액체가 고체로 변하는 과정은?|응고|승화|액화
화학|추운 날 수증기가 액체를 거치지 않고 서리가 될 때의 변화는?|기체에서 고체로|고체에서 액체로|액체에서 기체로
화학|물이 끓지 않아도 젖은 수건이 마르는 까닭은?|표면에서 물이 증발해서|물 전체가 응고해서|물이 모두 분해돼서
화학|일정한 압력에서 순수한 얼음과 물이 함께 있는 동안 열을 가하면 녹는 동안 온도는?|일정하게 유지된다|계속 급격히 오른다|계속 급격히 내린다
화학|물의 전기 분해에서 생기는 기체 두 가지는?|수소와 산소|질소와 헬륨|염소와 질소
화학|같은 온도와 압력에서 물을 전기 분해해 얻는 수소와 산소의 부피비는?|2 대 1|1 대 2|1 대 1
화학|종이를 태우는 변화가 화학 변화인 까닭은?|새로운 물질이 생겨서|종이의 크기만 달라져서|종이를 접을 수 있어서
화학|밀폐 용기에서 화학 반응 전후에 보존되는 것은?|전체 질량|물질의 종류|모든 분자의 개수
화학|화학 반응식의 양쪽에서 원소별 원자 수를 맞추려면 무엇을 조정할까요?|화학식 앞의 계수|원소 기호의 대소문자|화학식 안의 아래 첨자
화학|주위로 열을 내보내는 반응을 무엇이라 할까요?|발열 반응|흡열 반응|핵분열만을 뜻하는 반응
화학|일반적인 연소에 필요한 세 조건은?|탈 물질·산소·발화점 이상의 온도|빛·소금·바람|물·질소·낮은 온도
화학|촛불 위에 유리컵을 덮으면 잠시 뒤 꺼지는 주된 이유는?|산소 공급이 제한돼서|촛농의 질량이 갑자기 늘어서|유리가 산소를 만들어서
화학|25 ℃에서 pH가 3인 수용액은?|산성|중성|염기성
화학|25 ℃에서 순수한 물의 pH는?|7|1|14
화학|페놀프탈레인 용액을 묽은 수산화 나트륨 수용액에 넣으면?|분홍색이 된다|푸른색이 된다|검은색이 된다
화학|산과 염기가 반응해 서로의 성질을 약하게 하는 반응은?|중화 반응|연소 반응|핵융합 반응
화학|석회수를 뿌옇게 만드는 기체는?|이산화 탄소|수소|헬륨
화학|기체를 압축하면 부피가 크게 줄 수 있는 입자 모형상의 까닭은?|입자 사이 빈 공간이 커서|각 입자가 쉽게 사라져서|입자가 모두 액체여서
화학|온도와 기체량이 일정할 때 기체 부피를 절반으로 줄이면 이상 기체의 압력은?|두 배가 된다|절반이 된다|그대로다
화학|반응 뒤에도 전체적으로 소모되지 않으면서 반응 속도를 바꾸는 물질은?|촉매|용질의 질량|생성물의 부피
생명과학|생물의 몸을 이루는 기본 구조이자 생명 활동의 단위는?|세포|기관|개체군
생명과학|세포 안팎으로 드나드는 물질을 조절하는 구조는?|세포막|세포벽만|염색체
생명과학|식물 세포를 단단하게 지지하는 가장 바깥쪽 구조는?|세포벽|핵막|미토콘드리아
생명과학|식물 세포에서 광합성이 일어나는 곳은?|엽록체|핵|리보솜
생명과학|대부분의 진핵세포에서 세포 호흡으로 ATP를 많이 만드는 곳은?|미토콘드리아|세포벽|액포
생명과학|세포에서 단백질을 합성하는 구조는?|리보솜|세포막의 지질층|염색체의 끝
생명과학|사람 세포의 유전 정보를 담고 있는 물질은?|DNA|녹말|중성 지방
생명과학|비슷한 기능을 하는 세포들이 모여 이룬 단계는?|조직|기관계|개체
생명과학|기공을 열고 닫아 공기의 출입을 조절하는 세포는?|공변세포|적혈구|신경세포
생명과학|잎에서 물이 수증기 형태로 빠져나가는 현상은?|증산 작용|수분|발아
생명과학|뿌리에서 흡수한 물이 줄기 속에서 주로 이동하는 통로는?|물관|체관|꽃가루관
생명과학|잎에서 만든 당을 다른 기관으로 운반하는 통로는?|체관|물관|기관지
생명과학|뿌리털이 많으면 물을 흡수하기에 유리한 이유는?|흙과 닿는 표면적이 커져서|잎의 수가 줄어서|꽃이 더 진하게 물들어서
생명과학|감자에서 우리가 주로 먹는 부분은 어떤 기관이 변한 것일까요?|줄기|뿌리|열매
생명과학|양분을 저장하는 고구마의 굵은 부분은 어느 기관일까요?|뿌리|잎|꽃
생명과학|꽃에서 꽃가루가 만들어지는 곳은?|꽃밥|암술머리|씨방
생명과학|꽃가루가 암술머리에 옮겨 붙는 과정은?|수분|발아|증산
생명과학|속씨식물에서 수정 후 밑씨가 자라 주로 무엇이 될까요?|씨|열매껍질|꽃잎
생명과학|씨가 싹을 틔우는 과정은?|발아|수정|분해
생명과학|잎에 녹말이 있는지 확인할 때 쓰는 용액은?|아이오딘-아이오딘화 칼륨 용액|석회수|묽은 소금물
생명과학|입안에서 침 속 아밀레이스가 주로 분해하는 것은?|녹말|단백질|지방
생명과학|위에서 단백질 분해를 돕는 소화 효소는?|펩신|아밀레이스|락테이스
생명과학|사람의 소화관에서 소화된 영양소 대부분을 흡수하는 곳은?|소장|식도|입
생명과학|소장 안쪽 융털이 영양소 흡수에 유리한 이유는?|표면적이 넓어서|근육이 모두 없어서|온도가 매우 낮아서
생명과학|쓸개즙을 만드는 기관은?|간|쓸개|위
생명과학|혈액 성분 중 산소를 주로 운반하는 것은?|적혈구|백혈구|혈소판
생명과학|상처에서 피가 굳는 데 중요한 역할을 하는 혈액 성분은?|혈소판|적혈구|혈액 속 포도당
생명과학|혈액 속에서 세균 등과 싸우는 세포는?|백혈구|적혈구|뼈세포
생명과학|심장에서 나가는 혈액이 흐르는 혈관은?|동맥|정맥|림프관
생명과학|혈액과 조직 세포 사이의 물질 교환이 주로 일어나는 혈관은?|모세혈관|대동맥|대정맥
생명과학|숨을 들이쉴 때 가로막은 보통 어떻게 움직일까요?|아래로 내려간다|위로 올라간다|위치가 전혀 바뀌지 않는다
생명과학|혈액에서 노폐물을 걸러 오줌을 만드는 기관은?|콩팥|방광|식도
생명과학|눈에서 빛을 감지하는 세포가 분포한 곳은?|망막|각막|수정체
생명과학|밝은 곳에 들어가면 동공의 크기는 보통 어떻게 될까요?|작아진다|커진다|항상 같다
생명과학|귀에서 소리의 진동을 받아 처음으로 떨리는 얇은 막은?|고막|망막|흉막
생명과학|뜨거운 물체에 닿자마자 손을 떼는 자동적인 반응은?|반사 행동|광합성|발효
생명과학|뼈와 뼈가 만나는 부분은?|관절|힘줄|근섬유
생명과학|추운 날 몸이 떨리면 체온 유지에 도움이 되는 이유는?|근육 수축으로 열이 생긴다|열이 모두 빛으로 변한다|땀이 더 빨리 난다
생명과학|혈당이 높을 때 분비되어 혈당을 낮추는 호르몬은?|인슐린|글루카곤|아드레날린
생명과학|먹이 그물에서 햇빛을 이용해 스스로 양분을 만드는 생물은?|생산자|일차 소비자|이차 소비자
생명과학|죽은 생물의 유기물을 분해하는 생물의 예는?|곰팡이|토끼|메뚜기
생명과학|풀 → 토끼 → 여우 먹이 사슬에서 일차 소비자는?|토끼|풀|여우
생명과학|같은 지역에서 살아가는 같은 종의 개체 집단은?|개체군|군집|생물권
생명과학|생태계를 구성하는 비생물적 요소는?|햇빛|세균|민들레
생명과학|몸의 색이 주변 환경과 비슷해 잘 보이지 않는 것은?|보호색|경고음|영역 표시
생명과학|버섯이 속하는 생물 무리는?|균류|양치식물|척추동물
생명과학|척추가 없는 동물은?|문어|개구리|도마뱀
생명과학|거미와 곤충을 구별할 때 거미 성체의 다리는 몇 쌍일까요?|네 쌍|세 쌍|두 쌍
생명과학|한 지역에 사는 생물 종이 얼마나 다양한지를 나타내는 것은?|종 다양성|평균 기온|토양 산도
생명과학|감수 분열로 만들어진 사람의 정상 생식세포에 있는 염색체 수는?|23개|46개|92개
지구과학|태양에서 세 번째 궤도를 도는 행성은?|지구|금성|화성
지구과학|태양계 여덟 행성 중 태양에서 가장 먼 행성은?|해왕성|토성|천왕성
지구과학|얼음과 암석 조각으로 이루어진 넓은 고리가 특히 뚜렷한 행성은?|토성|지구|수성
지구과학|지구와 가장 비슷한 크기의 행성은?|금성|목성|해왕성
지구과학|태양계에서 주 소행성대는 어느 두 행성의 궤도 사이에 있을까요?|화성과 목성|지구와 화성|수성과 금성
지구과학|태양 가까이 오면 가스와 먼지 꼬리가 발달하는 천체는?|혜성|행성|중성자별
지구과학|우주에서 온 작은 물체가 대기에서 빛줄기를 만드는 현상은?|유성|오로라|무지개
지구과학|우주에서 온 물체가 다 타지 않고 땅에 떨어진 조각은?|운석|화산재|빙하
지구과학|태양계가 속한 은하는?|우리은하|안드로메다은하|대마젤란은하
지구과학|태양 다음으로 지구에서 가까운 별까지의 거리를 나타내기에 편리한 단위는?|광년|밀리미터|제곱미터
지구과학|별의 색깔이 푸른색에 가까울수록 표면 온도는 붉은 별보다 보통 어떨까요?|더 높다|더 낮다|항상 같다
지구과학|태양 표면의 흑점이 주위보다 어둡게 보이는 까닭은?|온도가 주위보다 낮아서|태양빛을 달이 막아서|그 부분에 바다가 있어서
지구과학|낮에 별이 맨눈으로 잘 보이지 않는 주된 까닭은?|대기에서 흩어진 햇빛이 밝아서|별들이 낮에 모두 꺼져서|낮에는 지구가 자전하지 않아서
지구과학|북반구에서 북쪽 방향을 찾는 데 쓰이는 별은?|북극성|시리우스|베텔게우스
지구과학|하루 동안 별이 동쪽에서 서쪽으로 움직이는 것처럼 보이는 이유는?|지구가 서쪽에서 동쪽으로 자전해서|별이 매일 지구를 한 바퀴 돌아서|달이 별을 밀어서
지구과학|지구가 태양 주위를 한 바퀴 도는 데 걸리는 시간은?|약 1년|약 하루|약 한 달
지구과학|우리나라에서 계절이 바뀌는 주된 까닭은?|자전축이 기울어진 채 지구가 공전해서|달의 크기가 매달 변해서|태양이 지구 주위를 돌아서
지구과학|한국이 여름일 때 호주의 계절은?|겨울|여름|봄
지구과학|우리나라에서 일 년 중 낮의 길이가 가장 긴 무렵은?|하지|동지|추분
지구과학|달이 날마다 다른 모양으로 보이는 주된 까닭은?|달이 공전하며 밝은 부분을 보는 방향이 달라져서|달이 스스로 빛을 켜고 꺼서|달 표면의 크기가 변해서
지구과학|보름달은 보통 언제 동쪽 하늘에서 떠오를까요?|해가 질 무렵|정오 무렵|해가 뜰 무렵
지구과학|일식 때 태양과 지구 사이에서 햇빛을 가리는 천체는?|달|화성|목성
지구과학|월식 때 달이 어두워지는 것은 누구의 그림자에 들어가기 때문일까요?|지구|금성|달 자체
지구과학|바닷물이 주기적으로 높아지고 낮아지는 현상은?|조석|너울|해일
지구과학|바닷물에 녹아 있는 물질 중 양이 가장 많은 염류는?|염화 나트륨|설탕|녹말
지구과학|넓은 바다에서 한 방향으로 지속해서 흐르는 바닷물의 흐름은?|해류|파도 마루|물보라
지구과학|지구의 물 중 가장 많은 양이 저장된 곳은?|바다|강|대기
지구과학|눈이 오랫동안 쌓이고 눌려 천천히 흐르는 얼음 덩어리는?|빙하|서리|우박
지구과학|빗물이 땅속으로 스며들어 지층에 존재하는 물은?|지하수|해수|구름
지구과학|물의 순환에서 바다의 물을 증발시키는 주된 에너지원은?|태양|달의 지진|지구 자기장
지구과학|날씨 변화가 주로 일어나는 대기층은?|대류권|성층권|열권
지구과학|태양 자외선의 상당 부분을 흡수하는 오존층이 있는 곳은?|성층권|외핵|맨틀
지구과학|공기가 지표의 단위 면적에 가하는 힘을 무엇이라고 할까요?|기압|진도|염분
지구과학|고도가 높아질수록 일반적으로 기압은 어떻게 될까요?|낮아진다|높아진다|항상 일정하다
지구과학|바람의 방향을 나타내는 북풍은 어느 쪽에서 불어올까요?|북쪽|남쪽|동쪽
지구과학|수평 방향에서 기압 차가 공기를 처음 밀어내는 방향은?|고기압에서 저기압 쪽|저기압에서 고기압 쪽|기압 차와 항상 수직인 쪽
지구과학|맑은 날 낮에 해안에서 부는 해풍의 방향은?|바다에서 육지로|육지에서 바다로|항상 북쪽으로
지구과학|공기를 식혀 수증기가 응결하기 시작하는 온도는?|이슬점|끓는점|어는점
지구과학|구름을 이루는 주된 입자는?|작은 물방울이나 얼음 결정|산소 분자만|모래알만
지구과학|일정 시간 동안 내린 비의 양을 측정하는 기구는?|우량계|기압계|지진계
지구과학|기온과 습도 같은 성질이 비슷한 거대한 공기 덩어리는?|기단|해령|판
지구과학|성질이 다른 두 기단이 만나는 경계면과 지표가 만나는 선은?|전선|등고선|경선
지구과학|암석이 그 자리에서 잘게 부서지거나 화학적으로 변하는 과정은?|풍화|운반|퇴적
지구과학|강물이 깎아 운반하던 모래가 하류에 쌓이는 과정은?|퇴적|분출|응결
지구과학|퇴적물이 다져지고 굳어져 만들어진 암석은?|퇴적암|변성암|화산암
지구과학|석회암이 높은 열과 압력을 받아 변한 암석은?|대리암|현무암|사암
지구과학|화강암의 광물 결정이 대체로 큰 까닭은?|마그마가 땅속에서 천천히 식어서|용암이 지표에서 아주 빨리 식어서|퇴적물이 바람에 쌓여서
지구과학|과거 생물의 몸이나 발자국 등이 지층에 남은 것은?|화석|단층|광맥
지구과학|지층이 힘을 받아 끊어지고 양쪽이 어긋난 구조는?|단층|습곡|연흔
지구과학|지구 내부에서 액체 상태로 알려진 층은?|외핵|내핵|지각`.split('\n').map(line => line.split('|'));

const regions = [
  {id:'meadow', name:'햇살 초원'},
  {id:'cloud', name:'구름섬'},
  {id:'observatory', name:'별빛 천문대'}
];
const regionOf = level => regions[level < 8 ? 0 : level < 15 ? 1 : 2];
const levelOf = n => Math.ceil(n / 5);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const pause = ms => new Promise(resolve => setTimeout(resolve, reduced.matches ? 0 : ms));
const tiles = new Map(), rows = [];
let pos=1, turn=1, question, deck=[], phase='answer', sound=false, audio;
let hearts=3, correctCount=0, highest=1, recovery='';
const visited=new Set(['meadow']);
function drawHearts(){
  $('hearts').textContent='♥'.repeat(hearts)+'♡'.repeat(3-hearts);
  $('hearts').setAttribute('aria-label','남은 하트 '+hearts+'개');
}
function restart(){
  runId=token();reply=null;
  $('pullLabel').textContent='슬롯 대기';$('pull').disabled=true;
  paintMachine([0,1,2]);
  hearts=3;correctCount=0;highest=1;recovery='';
  visited.clear();visited.add('meadow');turn=1;deck=[];
  land(1);ask();$('choices').firstChild.focus({preventScroll:true});
}
let margin, span, gap, topPad, currentRegion, movingPoint, currentPose;
function point(n){
  const level=levelOf(n), index=(n-1)%5;
  const col=level%2 ? index : 4-index;
  return {x:margin+span*(col+.5)/5, y:topPad+(20-level)*gap};
}
function setPose(pose){
  if(currentPose===pose)return;
  currentPose=pose;
  paintPlayer($('player'),pose);
}
function buildBoard(){
  for(let level=20;level>=1;level--){
    const row=document.createElement('div');row.className='row';
    const terrain=document.createElement('canvas');terrain.className='terrain';
    const label=document.createElement('span');label.className='floorLabel';
    label.textContent=level+'F';row.append(terrain,label);
    for(let col=0;col<5;col++){
      const n=(level-1)*5+(level%2 ? col+1 : 5-col);
      const cell=document.createElement('div');cell.className='tile';
      const number=document.createElement('strong');number.textContent=n;cell.append(number);
      const ladder=ladders.has(n), slide=slides.has(n);
      if(ladder || slide || n===1 || n===100){
        const marker=document.createElement('span');marker.className='marker'+(slide?' down':'');
        const icon=document.createElement('canvas');paintIcon(icon,ladder?'ladder':slide?'slide':'flag');
        marker.append(icon,ladder?'↑'+ladders.get(n):slide?'↓'+slides.get(n):n===1?'출발':'정상');cell.append(marker);
      }
      if(bombs.has(n)){
        const icon=document.createElement('canvas');
        icon.className='boardBomb';
        icon.setAttribute('role','img');
        icon.setAttribute('aria-label','폭탄칸');
        paintBoardBomb(icon);
        cell.append(icon);
      }
      tiles.set(n,cell);row.append(cell);
    }
    $('board').append(row);rows.push({level,row,terrain});
  }
}
function updateScene(force=false){
  const level=Math.max(1,Math.min(20,20-Math.round(($('scroll').scrollTop+cameraAnchor()-topPad)/gap)));
  const region=regionOf(level);
  if(force || region!==currentRegion){
    currentRegion=region;paintLandscape($('landscape'),region.id);
    $('stage').textContent=region.name;$('stageNo').textContent='WORLD 0'+(regions.indexOf(region)+1);
  }
}
function routePoint(from,to,t,slide){
  const a=point(from),b=point(to);
  return {x:a.x+(b.x-a.x)*t+(slide?Math.sin(t*Math.PI)*span*.055*(a.x>margin+span*.5?-1:1):0),
    y:a.y+(b.y-a.y)*(slide?t*t*(3-2*t):t)};
}
function drawRoutes(){
  const canvas=$('routes');canvas.width=Math.ceil($('world').clientWidth/2);canvas.height=Math.ceil($('world').clientHeight/2);
  canvas.style.width='100%';canvas.style.height='100%';
  const c=canvas.getContext('2d');c.scale(.5,.5);
  function stroke(points,color,width){
    c.beginPath();points.forEach(({x,y},i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  for(const [a,b] of ladders){
    const start=point(a),end=point(b);
    for(const offset of [-7,7]){
      const pts=[start,end].map(p=>({x:p.x+offset,y:p.y}));
      stroke(pts,'#365e44',5);stroke(pts,'#d2c076',2);
    }
    const steps=Math.ceil(Math.hypot(end.x-start.x,end.y-start.y)/14);
    for(let i=0;i<steps;i++){const p=routePoint(a,b,i/steps,false);stroke([{x:p.x-6,y:p.y},{x:p.x+6,y:p.y}],'#63855b',4);}
  }
  for(const [a,b] of slides){
    const pts=Array.from({length:65},(_,i)=>routePoint(a,b,i/64,true));
    stroke(pts,'#965749',12);stroke(pts,'#e7a174',8);stroke(pts,'#ffdb9b',3);
  }
}
function cameraAnchor(){
  const height=$('scroll').clientHeight;
  return Math.min(height*.73, height-document.querySelector('.dock').offsetHeight-32);
}
function drawActor(p,follow=true){
  $('player').style.left=p.x+'px';$('player').style.top=p.y+'px';
  if(follow)$('scroll').scrollTop=p.y-cameraAnchor();
}
function placeBubble(){
  const bubble=$('bubble'), p=point(pos);
  if(bubble.hidden)return;
  const left=Math.max(8,Math.min(p.x-bubble.offsetWidth*.4,$('world').clientWidth-bubble.offsetWidth-8));
  const above=p.y-$('player').offsetHeight-9;
  const below=above-bubble.offsetHeight<document.querySelector('.hud').getBoundingClientRect().bottom+6;
  bubble.classList.toggle('below',below);
  bubble.style.left=left+'px';
  bubble.style.top=(below?p.y+43:above)+'px';
  bubble.style.setProperty('--tail',Math.max(8,Math.min(bubble.offsetWidth-22,p.x-left-7))+'px');
}
function speech(tag,message){
  $('bubble').hidden=false;$('category').textContent=tag;$('question').textContent=message;placeBubble();
}
function sizeWorld(){
  const dockTop=document.querySelector('.dock').getBoundingClientRect().top;
  const bottomSpace=$('scene').getBoundingClientRect().bottom-dockTop+48;
  $('world').style.height=point(1).y+bottomSpace+'px';
}
function layout(){
  const area=$('scroll');
  gap=area.clientWidth<620?94:105;
  topPad=Math.ceil(document.querySelector('.hud').getBoundingClientRect().bottom)+$('player').offsetHeight+6;
  margin=area.clientWidth<620?26:Math.max(55,area.clientWidth*.085);span=area.clientWidth-2*margin;
  sizeWorld();
  rows.forEach(({level,row,terrain})=>{
    Object.assign(row.style,{left:margin+'px',width:span+'px',top:point(level*5).y+'px',height:'40px'});
    paintPlatform(terrain,regionOf(level).id,level);
  });
  drawRoutes();drawActor(movingPoint||point(pos));placeBubble();updateScene(true);
}
function land(n){
  tiles.get(pos).classList.remove('active');pos=n;tiles.get(pos).classList.add('active');
  highest=Math.max(highest,n);
  const region=regionOf(levelOf(n));
  if(!visited.has(region.id)){
    visited.add(region.id);
    if(hearts<3){hearts++;recovery=region.name+' 첫 진입! 하트 +1';}
  }
  drawHearts();
  $('position').textContent=String(n).padStart(2,'0');$('floor').textContent=levelOf(n)+'F / 20F';
  drawActor(point(n));setPose(ladders.has(n)?'look':'idle');updateScene();
}
function shuffle(items){
  const arr=[...items];
  for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}
  return arr;
}
function tone(freq){
  if(!sound||!audio)return;
  const osc=audio.createOscillator(),g=audio.createGain();osc.type='square';osc.frequency.value=freq;
  g.gain.setValueAtTime(.035,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.1);
  osc.connect(g);g.connect(audio.destination);osc.start();osc.stop(audio.currentTime+.11);
}
function ask(){
  phase='answer';if(!deck.length)deck=shuffle(pool);question=turn>1&&reply?pool[reply.next]:deck.pop();
  $('turn').textContent='TURN '+String(turn).padStart(2,'0');
  speech(ladders.has(pos)?'사다리를 타자! · '+question[0]:'탐험가 · '+question[0],question[1]);
  $('feedback').textContent=ladders.has(pos)?'정답을 고르면 '+ladders.get(pos)+'번까지 올라가요.':'정답을 맞히고 슬롯 손잡이를 당기세요.';
  if(recovery){$('feedback').textContent=recovery+' · '+$('feedback').textContent;recovery='';}
  $('choices').replaceChildren();$('submit').hidden=true;
  shuffle(question.slice(2)).forEach((answer,i)=>{
    const b=document.createElement('button');b.className='answer';b.dataset.value=answer;
    const letter=document.createElement('span');letter.textContent=String.fromCharCode(65+i);b.append(letter,answer);
    b.onclick=()=>answerQuestion(answer);$('choices').append(b);
  });
  drawActor(point(pos));placeBubble();
}
function travel(to,mode){
  const from=pos,duration=mode==='hop'?320:mode==='climb'?1450:950;
  return new Promise(resolve=>{
    const start=performance.now();
    function frame(now){
      const t=reduced.matches?1:Math.min(1,(now-start)/duration);
      const p=routePoint(from,to,t,mode==='slide');
      if(mode==='hop')p.y-=Math.sin(t*Math.PI)*29;
      if(mode==='climb')p.x+=Math.sin(t*Math.PI*10)*2;
      movingPoint=p;drawActor(p);
      setPose(mode==='climb'?(Math.floor(t*10)%2?'look':'climb'):mode==='hop'?'stride':'idle');
      if(t<1){requestAnimationFrame(frame);return;}
      movingPoint=null;land(to);resolve();
    }requestAnimationFrame(frame);
  });
}
function finish(tag,message){
  speech(tag,message);$('feedback').textContent=message;$('submit').hidden=false;
  $('submit').textContent=phase==='win'?'다시 플레이':'다음 문제';
}
async function animateHeartChange(change){
  const overlay=document.createElement('div');
  overlay.className='heartChange';
  overlay.setAttribute('aria-hidden','true');
  const sprite=document.createElement('canvas');
  sprite.width=13;
  sprite.height=11;
  const ctx=sprite.getContext('2d');
  const palette={d:'#522d40',r:'#ef5262',s:'#b72f51',h:'#ffaaa2',w:'#fff2da'};
  const pixels=[
    '  ddd   ddd  ',
    ' dhhhd dhhhd ',
    'dhwwrrdrrrrsd',
    'dhwrrrrrrrrsd',
    'drrrrrrrrrssd',
    ' drrrrrrrssd ',
    '  drrrrrssd  ',
    '   drrrssd   ',
    '    drssd    ',
    '     dsd     ',
    '      d      '
  ];
  pixels.forEach((row,y)=>[...row].forEach((pixel,x)=>{
    if(pixel===' ')return;
    ctx.fillStyle=palette[pixel];
    ctx.fillRect(x,y,1,1);
  }));
  overlay.style.setProperty('--sprite','url('+sprite.toDataURL()+')');
  for(let i=0;i<Math.max(hearts,hearts+change);i++){
    const heart=document.createElement('span');
    heart.className='life';
    overlay.append(heart);
  }
  const changing=overlay.lastChild;
  if(change>0)changing.classList.add('emptyHeart');
  document.body.append(overlay);
  await pause(420);
  changing.classList.remove('emptyHeart');
  changing.classList.add(change>0?'gained':'split');
  hearts+=change;
  drawHearts();
  tone(change>0?800:190);
  await new Promise(resolve=>setTimeout(resolve,reduced.matches?350:950));
  overlay.remove();
}
async function answerQuestion(answer){
  if(phase!=='answer')return;
  phase='moving';drawActor(point(pos));
  for(const b of $('choices').children){
    b.disabled=true;
    if(b.dataset.value===question[2])b.classList.add('correct');
    else if(b.dataset.value===answer)b.classList.add('wrong');
  }
  await recordTurn(answer);
  if(answer!==question[2]){
    await animateHeartChange(-1);
    if(hearts===0){
      phase='over';
      $('lastCorrect').textContent='마지막 문제의 정답은 '+question[2]+'입니다.';
      $('result').textContent='최고 도달 '+highest+'번 칸 · 맞힌 문제 '+correctCount+'개';
      $('over').showModal();
      return;
    }
    phase='next';
    finish('정답 확인','정답은 '+question[2]+'! 남은 하트 '+hearts+'개');
    return;
  }
  correctCount++;
  tone(690);$('bubble').hidden=true;
  if(ladders.has(pos)){
    $('feedback').textContent='정답! 사다리를 타고 올라갑니다.';await travel(ladders.get(pos),'climb');
    await endMovement();
    return;
  }
  paintMachine([0,1,2]);$('station').hidden=false;
  phase='ready';$('choices').replaceChildren();
  $('feedback').textContent='정답! 손잡이를 당겨 슬롯을 돌리세요.';
  $('pullLabel').textContent='손잡이 당기기';$('pull').disabled=false;
  $('pull').focus({preventScroll:true});
}
function rollNumberReels(){
  // Pick the sum first so totals with more combinations aren't more likely.
  const total=reply?.roll || 1+Math.floor(Math.random()*6);
  const combinations=[];
  for(let first=0;first<=2;first++){
    for(let second=0;second<=2;second++){
      const third=total-first-second;
      if(third>=0 && third<=2)combinations.push([first,second,third]);
    }
  }
  return combinations[Math.floor(Math.random()*combinations.length)];
}
async function spinMachine(){
  if(phase!=='ready')return;
  phase='moving';$('pull').disabled=true;$('pullLabel').textContent='회전 중';
  const origin=pos;
  const chance=Math.random();
  const symbol=reply ? (reply.roll===8?'bomb':reply.roll===7?'heart':'move')
    : (chance<.75?'move':chance<.90?'heart':'bomb');
  const reels=symbol==='move'?rollNumberReels():[symbol,symbol,symbol];
  if(!reduced.matches){
    const started=performance.now();
    const durations=[1750,2130,2500];
    const stops=reels.map((symbol,i)=>(4+i)*reelStrip.length+reelStrip.indexOf(symbol));
    await new Promise(resolve=>{
      function frame(now){
        const elapsed=now-started;
        const positions=stops.map((stop,i)=>{
          const t=Math.min(1,elapsed/durations[i]);
          return i+(stop-i)*(1-(1-t)**1.6);
        });
        paintMachine(reels,elapsed,positions);
        if(elapsed<durations[2]&&!reduced.matches)requestAnimationFrame(frame);
        else resolve();
      }
      requestAnimationFrame(frame);
    });
  }
  paintMachine(reels);
  let message, distance=0;
  if(symbol==='move'){
    distance=reels.reduce((sum,n)=>sum+n,0);
    message=reels.join(' + ')+' = '+distance+'칸 전진!';
  }else if(symbol==='heart'){
    message=hearts===3?'하트가 이미 가득해요.':'하트 하나 회복!';
  }else{
    message=levelOf(pos)===1?'폭탄! 1층이라 제자리에 머물러요.':'폭탄! 한 층 아래로 떨어져요.';
  }
  $('pullLabel').textContent=message;$('feedback').textContent=message;
  await new Promise(resolve=>setTimeout(resolve,1050));
  $('station').hidden=true;
  if(symbol==='move'){
    const destination=Math.min(100,pos+distance),lit=[];
    for(let n=pos+1;n<=destination;n++){tiles.get(n).classList.add('lit');lit.push(n);await pause(65);}
    while(pos<destination){await travel(pos+1,'hop');tone(370+pos%5*65);}
    lit.forEach(n=>tiles.get(n).classList.remove('lit'));
  }else if(symbol==='heart'){
    if(hearts<3)await animateHeartChange(1);
  }else{
    await explode();
  }
  await endMovement(pos!==origin);
}
async function explode(){
  const level=levelOf(pos);
  const burst=document.createElement('span');
  burst.className='burst';
  burst.setAttribute('aria-hidden','true');
  const p=point(pos);
  burst.style.left=p.x+'px';
  burst.style.top=p.y-24+'px';
  $('world').append(burst);
  tone(110);
  await pause(500);
  burst.remove();
  if(level>1)await travel((level-2)*5+5-(pos-1)%5,'fall');
}
async function endMovement(landed=true){
  while(landed&&bombs.has(pos)){
    const from=pos;
    const icon=tiles.get(pos).querySelector('.boardBomb');
    icon.hidden=true;
    $('feedback').textContent=pos+'번 폭탄칸! 한 층 아래로 떨어져요.';
    await explode();
    icon.hidden=false;
    landed=pos!==from;
    await pause(380);
  }
  if(slides.has(pos)){
    $('feedback').textContent='미끄럼틀! 아래로 내려갑니다.';await travel(slides.get(pos),'slide');
  }
  if(pos===100){phase='win';tone(940);$('choices').replaceChildren();finish('탐험 성공!',turn+'턴 만에 정상에 도착했어요!');celebrate();return;}
  turn++;ask();
}
paintMachine([0,1,2]);
$('pull').onclick=spinMachine;
buildBoard();document.querySelectorAll('[data-icon]').forEach(el=>paintIcon(el,el.dataset.icon));
layout();land(1);ask();new ResizeObserver(layout).observe($('scene'));
new ResizeObserver(()=>{
  sizeWorld();
  drawActor(movingPoint||point(pos));
}).observe(document.querySelector('.dock'));
$('menu').addEventListener('click',event=>{
  if(event.target.closest('button'))$('menu').open=false;
});
document.addEventListener('pointerdown',event=>{
  if(!$('menu').contains(event.target))$('menu').open=false;
});
$('scroll').addEventListener('scroll',()=>updateScene(),{passive:true});
$('submit').onclick=()=>{
  if(phase==='win'){restart();return;}
  if(phase!=='next')return;
  turn++;
  ask();$('choices').firstChild.focus({preventScroll:true});
};
$('help').onclick=()=>$('rules').showModal();$('close').onclick=()=>$('rules').close();
$('sound').onclick=()=>{
  sound=!sound;if(sound){audio||=new AudioContext();audio.resume();tone(660);}
  $('sound').querySelector('span').textContent='효과음 '+(sound?'ON':'OFF');
  $('sound').setAttribute('aria-pressed',sound);$('sound').setAttribute('aria-label','효과음 '+(sound?'끄기':'켜기'));
};

paintGameOver($('gameOverArt'));
$('over').oncancel=e=>e.preventDefault();
$('restart').onclick=()=>{$('over').close();restart();};

if(document.fullscreenEnabled){
  const button=$('fullscreen');
  button.hidden=false;
  button.onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{
      $('feedback').textContent='이 창에서는 전체 화면 전환을 사용할 수 없어요.';
    }
  };
  document.addEventListener('fullscreenchange',()=>{
    button.textContent=document.fullscreenElement?'화면 축소':'전체 화면';
  });
}

$('creditsOpen').onclick=()=>{
  paintClub($('clubArt'));
  $('credits').showModal();
};
$('credits').onclose=()=>$('menu').querySelector('summary').focus({preventScroll:true});
