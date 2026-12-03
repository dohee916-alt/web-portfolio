# FOLI:ON — PDF 이미지 갱신 절차

2026-12-03 실제 성공한 방식. 저장소: dohee916-alt/web-portfolio, 브랜치 main. 기존 디자인, 레이어, 스크롤/줌, 링크 오버레이, 프로젝트 순서는 변경하지 않는다.

## 페이지 매핑

| PDF 페이지 (1부터) | 저장 경로 |
|---|---|
| 3 | assets/final/journey/1.webp |
| 4–10 | assets/final/glow/1.webp ~ 7.webp |
| 11–16 | assets/final/raon/1.webp ~ 6.webp |
| 17–22 | assets/final/echord/1.webp ~ 6.webp |
| 23–29 | assets/final/prescribed/1.webp ~ 7.webp |

총 27장. PDF 1–2, 30 이후는 웹 이미지 대상이 아님. 새 PDF의 페이지 순서를 먼저 확인한다. PDF 전체 파일이나 이력서 페이지를 저장소에 올리지 않는다.

## 1. 원본 PDF에서 렌더링

현재 대화에 첨부된 실제 파일 경로를 사용한다. 이전 세션 임시 경로를 추측해서 사용하지 않는다. 미리보기 이미지나 재생성한 이미지를 사용하지 않는다. Python PyMuPDF(fitz), Pillow로 원본을 렌더링한다. 기존 원본 페이지 크기는 1920×1080 pt, 2배 렌더링으로 3840×2160 px. 비율이 달라졌으면 먼저 확인하고 임의로 늘리지 않는다.

```python
import fitz, base64
from pathlib import Path
from PIL import Image

pdf = Path("실제 첨부 PDF 경로")
out = Path("/mnt/data/portfolio-transfer")
out.mkdir(parents=True, exist_ok=True)
doc = fitz.open(pdf)
assert len(doc) >= 29
for group, first, count in [
    ("journey", 3, 1), ("glow", 4, 7),
    ("raon", 11, 6), ("echord", 17, 6),
    ("prescribed", 23, 7)
]:
    for n in range(1, count+1):
        page = doc[first+n-2]
        assert abs(page.rect.width/page.rect.height-16/9)<0.001
        pix = page.get_pixmap(matrix=fitz.Matrix(3840/page.rect.width,2160/page.rect.height), alpha=False)
        im = Image.frombytes("RGB",(pix.width,pix.height),pix.samples)
        assert im.size == (3840,2160)
        path = out/f"{group}-{n}.webp"
        im.save(path,quality=95,method=3)
        with Image.open(path) as check:
            assert check.format == "WEBP" and check.size == (3840,2160)
            check.load()
        data = path.read_bytes()
        path.with_suffix(".webp.txt").write_text(base64.b64encode(data).decode("ascii"))
        print(group,n,len(data))
```

필요한 페이지만 렌더링해도 된다. PDF 재내보내기 시 사소한 픽셀 차이가 여러 페이지에서 발생할 수 있으므로 확실한 변경 범위가 없으면 전체 27장을 갱신한다.

## 2. 실제 성공한 ChatGPT → GitHub 전송 방법

Python/컨테이너와 GitHub 커넥터의 실행 환경은 분리될 수 있다. 원본 WebP의 Base64를 채팅에 출력하거나 복사하지 않는다. 긴 메시지 제한과 잘림을 피한다.

1. 위에서 만든 **한 줄짜리 Base64 텍스트 파일**을 files__manage_library의 upload로 개인 라이브러리에 임시 저장한다. container_path는 이번에 실제로 생성한 .webp.txt 경로, destination_path는 고유한 임시 이름. 반환된 file_id를 보존한다. 큰 작업은 5~10개씩 나눠 실행한다. 타임아웃 시 결과를 확인하거나 고유 경로를 재사용해 재시도한다.
2. functions.exec 안에서 files__read({read:[{ref_id: 반환된 file_id}]})로 읽는다. 결과의 results[0].content[0] 문자열을 **모델 출력에 노출하지 않고** 그대로 create_blob에 전달한다.
3. 원본 WebP 바이트 수를 n이라고 할 때 Base64 길이가 4*Math.ceil(n/3)이고 UklGR로 시작하는지 확인한다. 잘렸다면 업로드하지 않는다.
4. mcp__GitHub__create_blob({repository_full_name:"dohee916-alt/web-portfolio",content:s,encoding:"base64"}) 호출. 반환 SHA를 프로젝트별 파일 경로에 매핑한다. create_file/update_file은 UTF-8 텍스트용이므로 바이너리 WebP 자체에는 사용하지 않는다.

```js
const repo = "dohee916-alt/web-portfolio";
const r = await tools.files__read({read:[{ref_id:fileId}]});
const s = r.results[0].content[0];
if (typeof s !== "string" || s.length !== 4*Math.ceil(byteCount/3) || !s.startsWith("UklGR")) throw Error("Invalid transfer");
const b = await tools.mcp__GitHub__create_blob({
  repository_full_name:repo, content:s, encoding:"base64"
});
text({path,sha:b.result.sha});
```

이 방식은 2026-12-03 첫 번째 27장 교체(6cf87605862f1e6c24f709312c169d93f0a5ada4)와 두 번째 27장 교체(74bbdc1ea915692f3e735b7e736d700c0555c9ff)에서 실제 성공했다. 라이브러리 원본 PDF materialize는 이전에 권한 오류가 났으므로 이미 첨부되어 마운트된 PDF는 직접 읽는다. 기존 ZIP 분할 Actions 방식은 성공한 최종 경로가 아니다. 이 문서의 Blob 방식이 우선이다.

## 3. 일괄 커밋 및 캐시 갱신

- 최신 main HEAD를 search_commits(query:"", repository_full_name:repo, topn:1)로 확인한다.
- 각 이미지의 tree entry: {path:"assets/final/glow/1.webp",mode:"100644",type:"blob",sha:blobSha}.
- 기존 projects.js를 HEAD에서 읽고 해당 이미지 URL의 ?v= 값만 새 고유 버전으로 바꾼다. 전체 갱신 시 27개 확인.
- 기존 index.html에서 projects.js?v= 값만 동일 버전으로 바꾼다.
- 두 텍스트 파일은 tree entry의 content에 문자열로 넣는다.
- create_tree({repository_full_name:repo,base_tree_sha:head,tree_elements:entries})를 호출한다. 이 커넥터에서는 HEAD 커밋 SHA를 base_tree_sha로 사용하는 방식이 실제 성공했다.
- create_commit({repository_full_name:repo,parent_sha:head,tree_sha:tree.result.sha,message:"Refresh portfolio images from revised PDF"}).
- update_ref({repository_full_name:repo,branch_name:"main",sha:commit.result.sha,expected_sha:head}). force 사용 금지. HEAD가 바뀌었으면 새 상태를 읽고 재구성한다.
- fetch_commit으로 변경 파일 목록, fetch_file로 projects.js의 전체 경로 및 버전, 최신 HEAD 확인. 이미지 외 예상하지 않은 변경 파일이 있으면 중단한다.
- GitHub Pages 실제 배포 및 화면 렌더링은 별도로 검증한다. 커밋 성공만으로 배포 성공을 주장하지 않는다.

## 4. 직접 수정할 때

Figma에서 해당 장표를 3840×2160으로 내보내고 WebP로 변환해 같은 폴더/파일명으로 GitHub Upload files → Commit changes. 필요시 projects.js와 index.html의 버전값만 갱신한다. 링크 위치를 이동한 장표는 기존 투명 링크 오버레이도 따로 검토한다.

## 5. 금지 사항

PDF 장표의 텍스트, 배경, 비율을 재디자인하지 않는다. 파일 순서를 임의로 바꾸지 않는다. 임시 Base64 파일, 전체 PDF, 이력서, 개인 라이브러리 ID를 공개 저장소에 넣지 않는다. 이전 SHA나 임시 파일 경로를 그대로 재사용하지 않고 매번 실제 입력 및 HEAD를 검증한다.
